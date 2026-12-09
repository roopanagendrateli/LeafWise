import { ADVISORY_DESK_HOURS } from './_lib/contacts.js';
import { callGroq, getGroqModel, GroqApiError } from './_lib/groq.js';
import { getServiceStatus } from './_lib/tools.js';
import type { HealthApiResponse } from './_lib/types.js';

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const checkedAt = new Date().toISOString();
  const model = getGroqModel();

  const [serviceStatus, groqCheck] = await Promise.all([
    getServiceStatus(),
    (async (): Promise<{ ok: boolean; status: HealthApiResponse['status']; message: string }> => {
      try {
        await callGroq({
          messages: [
            { role: 'system', content: 'Respond with OK only.' },
            { role: 'user', content: 'ping' },
          ],
          temperature: 0,
          maxTokens: 8,
          timeoutMs: 6000,
        });
        return {
          ok: true,
          status: 'ok',
          message: 'Advisory model and weather feed are ready.',
        };
      } catch (err) {
        if (err instanceof GroqApiError) {
          const mappedStatus: HealthApiResponse['status'] =
            err.code === 'missing_key'
              ? 'missing_key'
              : err.code === 'invalid_key'
              ? 'invalid_key'
              : err.code === 'model_not_found'
              ? 'model_not_found'
              : err.code === 'rate_limited'
              ? 'rate_limited'
              : 'network_error';
          return {
            ok: false,
            status: mappedStatus,
            message: err.message,
          };
        }
        return {
          ok: false,
          status: 'network_error',
          message: 'Unable to verify advisory service connectivity.',
        };
      }
    })(),
  ]);

  const payload: HealthApiResponse = {
    ok: groqCheck.ok,
    status: groqCheck.status,
    message: groqCheck.message,
    model,
    weatherFeed: serviceStatus.weatherFeed,
    advisoryDeskHours: ADVISORY_DESK_HOURS,
    checkedAt,
  };

  res.status(200).json(payload);
}
