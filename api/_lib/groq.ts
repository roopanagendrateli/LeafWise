export interface GroqMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_call_id?: string;
  name?: string;
  tool_calls?: GroqToolCall[];
}

export interface GroqToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface GroqToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export type GroqErrorCode =
  | 'missing_key'
  | 'invalid_key'
  | 'model_not_found'
  | 'rate_limited'
  | 'network_error'
  | 'upstream_error';

export class GroqApiError extends Error {
  code: GroqErrorCode;
  statusCode: number;

  constructor(code: GroqErrorCode, message: string, statusCode = 500) {
    super(message);
    this.name = 'GroqApiError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function getGroqModel(): string {
  return (process.env.MODEL || '').trim() || 'openai/gpt-oss-120b';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function safeJsonParse<T>(raw: string): T | null {
  const trimmed = raw.trim();
  const unwrapped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(unwrapped) as T;
  } catch {
    const firstBrace = unwrapped.indexOf('{');
    const lastBrace = unwrapped.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(unwrapped.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export interface CallGroqOptions {
  messages: GroqMessage[];
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  tools?: GroqToolDefinition[];
  toolChoice?: 'auto' | 'none';
  timeoutMs?: number;
}

export interface CallGroqResult {
  content: string;
  toolCalls: GroqToolCall[];
  model: string;
}

export async function callGroq(options: CallGroqOptions): Promise<CallGroqResult> {
  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    throw new GroqApiError(
      'missing_key',
      'GROQ_API_KEY is not configured on the server. Add GROQ_API_KEY in your environment settings to enable advisory answers.',
      503
    );
  }

  const model = getGroqModel();
  const maxAttempts = 3;
  const timeoutMs = options.timeoutMs ?? 15000;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const payload: Record<string, unknown> = {
        model,
        messages: options.messages,
        temperature: options.temperature ?? 0.2,
        max_tokens: options.maxTokens ?? 900,
      };

      if (options.jsonMode) {
        payload.response_format = { type: 'json_object' };
      }
      if (options.tools && options.tools.length > 0) {
        payload.tools = options.tools;
        payload.tool_choice = options.toolChoice ?? 'auto';
      }

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      clearTimeout(timer);

      if (res.status === 401 || res.status === 403) {
        throw new GroqApiError(
          'invalid_key',
          'The configured GROQ_API_KEY was rejected (401). Please verify the server secret.',
          401
        );
      }

      if (res.status === 404) {
        throw new GroqApiError(
          'model_not_found',
          `The configured Groq model "${model}" was not found (404). Check the MODEL environment variable.`,
          404
        );
      }

      if (res.status === 429) {
        if (attempt < maxAttempts - 1) {
          const retryAfterHeader = res.headers.get('retry-after');
          const retrySeconds = retryAfterHeader ? Number(retryAfterHeader) : NaN;
          const backoffMs =
            Number.isFinite(retrySeconds) && retrySeconds > 0
              ? Math.min(retrySeconds * 1000, 3500)
              : 700 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
          await sleep(backoffMs);
          continue;
        }
        throw new GroqApiError(
          'rate_limited',
          'The advisory model is receiving too many requests right now (429). Please wait a moment and try again.',
          429
        );
      }

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        // Some Groq errors return 400 when json_object or tool calling has minor model quirks
        if (res.status >= 500 && attempt < maxAttempts - 1) {
          await sleep(600 * (attempt + 1));
          continue;
        }
        throw new GroqApiError(
          'upstream_error',
          `Advisory service returned status ${res.status}. ${errBody.slice(0, 140)}`.trim(),
          res.status
        );
      }

      const data = (await res.json()) as {
        choices?: Array<{
          message?: {
            content?: string | null;
            tool_calls?: GroqToolCall[];
          };
        }>;
      };

      const message = data?.choices?.[0]?.message;
      return {
        content: message?.content ?? '',
        toolCalls: message?.tool_calls ?? [],
        model,
      };
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof GroqApiError) {
        throw err;
      }
      if (attempt < maxAttempts - 1) {
        await sleep(500 * (attempt + 1));
        continue;
      }
      throw new GroqApiError(
        'network_error',
        'Unable to reach the advisory model right now due to a network or timeout issue. Please check your connection and try again.',
        503
      );
    }
  }

  throw new GroqApiError(
    'rate_limited',
    'The advisory service is temporarily busy. Please try again in a few seconds.',
    429
  );
}
