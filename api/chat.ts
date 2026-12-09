import { ESCALATION_CONTACTS, PERSISTENT_SAFETY_NOTICE } from './_lib/contacts.js';
import { callGroq, GroqApiError, safeJsonParse, type GroqMessage } from './_lib/groq.js';
import { retrieveKBChunks } from './_lib/kb.js';
import { screenSafety } from './_lib/safety.js';
import { getContacts, getServiceStatus, getWeatherRisk, GROQ_TOOLS } from './_lib/tools.js';
import type {
  AdvisoryPayload,
  ChatApiResponse,
  ChatHistoryItem,
  FieldContext,
  InterpretationResult,
  KBChunk,
  QueryIntent,
  ServiceStatusResult,
  WeatherRiskResult,
} from './_lib/types.js';

const KNOWN_CROPS = [
  'tomato',
  'potato',
  'rice',
  'paddy',
  'wheat',
  'cotton',
  'grape',
  'maize',
  'corn',
  'sugarcane',
  'citrus',
  'lemon',
  'orange',
  'chilli',
  'chickpea',
  'pigeonpea',
  'banana',
  'brinjal',
  'okra',
  'mango',
  'onion',
];

const SYMPTOM_HINTS = [
  'spot',
  'spots',
  'blight',
  'yellow',
  'yellowing',
  'curl',
  'curling',
  'wilt',
  'wilting',
  'rot',
  'rotting',
  'powder',
  'powdery',
  'mildew',
  'rust',
  'pustule',
  'lesion',
  'lesions',
  'canker',
  'scab',
  'dry',
  'drying',
  'drop',
  'toppl',
  'whitefly',
  'ooze',
  'streak',
  'halo',
  'damping',
  'necrotic',
  'fungus',
  'brown',
  'black',
  'white',
];

function heuristicInterpret(message: string, ctx: FieldContext): InterpretationResult {
  const lower = message.toLowerCase();
  const cropMatch = KNOWN_CROPS.find((c) => lower.includes(c)) || ctx.crop || '';
  const symptoms = SYMPTOM_HINTS.filter((s) => lower.includes(s));
  if (ctx.symptomArea && !symptoms.includes(ctx.symptomArea)) {
    symptoms.push(ctx.symptomArea);
  }

  let intent: QueryIntent = 'disease_help';
  if (/\b(status|hours|online|working|service|weather feed|helpline hours)\b/i.test(lower)) {
    intent = 'service_status';
  } else if (/\b(who do i call|contact|helpline|phone|number|kvk|kisan call|portal|icar|sample)\b/i.test(lower)) {
    intent = lower.includes('sample') ? 'disease_help' : 'contacts';
  } else if (/\b(weather|rain|humidity|forecast|risk|this week|climate)\b/i.test(lower)) {
    intent = 'weather_risk';
  } else if (/\b(prevent|prevention|avoid|protect|stop spread)\b/i.test(lower)) {
    intent = 'prevention';
  }

  const locationMatch = message.match(/\bin\s+([A-Z][a-zA-Z\s]{2,24})/);
  const location = (locationMatch?.[1]?.trim() || ctx.location || '').trim();

  const missing_info: string[] = [];
  if (!cropMatch && intent === 'disease_help') missing_info.push('crop');
  if (symptoms.length === 0 && intent === 'disease_help') missing_info.push('symptoms');

  return {
    intent,
    crop: cropMatch,
    symptoms,
    location,
    confidence: 0.6,
    needs_clarification: intent === 'disease_help' && !cropMatch && symptoms.length === 0,
    missing_info,
  };
}

function normalizeContext(raw: unknown): FieldContext {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<FieldContext>;
  return {
    crop: typeof obj.crop === 'string' ? obj.crop.trim().slice(0, 60) : '',
    location: typeof obj.location === 'string' ? obj.location.trim().slice(0, 80) : '',
    growthStage: typeof obj.growthStage === 'string' ? obj.growthStage.trim().slice(0, 60) : '',
    symptomArea: typeof obj.symptomArea === 'string' ? obj.symptomArea.trim().slice(0, 40) : '',
    urgency:
      obj.urgency === 'spreading' || obj.urgency === 'emergency' ? obj.urgency : 'watching',
    reportingFrom:
      obj.reportingFrom === 'phone' ||
      obj.reportingFrom === 'farm_sensor' ||
      obj.reportingFrom === 'extension_office'
        ? obj.reportingFrom
        : '',
  };
}

function normalizeHistory(raw: unknown): ChatHistoryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-6)
    .filter(
      (item): item is ChatHistoryItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string'
    )
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, 800),
    }));
}

async function interpretQuery(
  message: string,
  context: FieldContext,
  history: ChatHistoryItem[]
): Promise<InterpretationResult> {
  const historySummary = history
    .map((h) => `${h.role}: ${h.content}`)
    .join('\n')
    .slice(0, 1200);

  const systemPrompt = `You classify agricultural queries for "Leafwise", an Indian crop disease advisory assistant.
Return STRICT JSON ONLY matching:
{
  "intent": "disease_help" | "prevention" | "treatment_guidance" | "weather_risk" | "service_status" | "contacts" | "out_of_scope",
  "crop": "string (empty if unknown)",
  "symptoms": ["string"],
  "location": "string (city/district in India, empty if unknown)",
  "confidence": 0.0 to 1.0,
  "needs_clarification": boolean,
  "missing_info": ["crop" | "symptoms" | "location"]
}

Rules:
- Use "weather_risk" when the user asks about weather-driven fungal/blight/mildew/rust risk or rain/humidity forecast for a place.
- Use "service_status" when asking if the weather feed, helpline, or advisory desk is online/hours.
- Use "contacts" when asking who to call, helpline numbers, KVK, or portal links. (If asking how to collect/submit a plant sample, use "disease_help" or "contacts".)
- Use "out_of_scope" for topics completely unrelated to crops, agriculture, plant diseases, weather risk, or farm support (e.g. recipes, politics, coding, loans, sports, movies).
- Set "needs_clarification": true ONLY when intent is disease_help/prevention/treatment_guidance AND the user's message + field context lacks BOTH clear crop and clear symptoms (e.g. "it looks bad", "help my farm", "plants are sick" with no crop/symptoms), OR when intent is weather_risk and location is missing.
- Merge with Field Context provided below: if Field Context already has crop or location, include it.`;

  const userPrompt = `User message: ${message}
Field Context: crop="${context.crop}", location="${context.location}", growthStage="${context.growthStage}", symptomArea="${context.symptomArea}", urgency="${context.urgency}"
Recent History:
${historySummary || '(none)'}`;

  const result = await callGroq({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0,
    maxTokens: 320,
    jsonMode: true,
    timeoutMs: 12000,
  });

  const parsed = safeJsonParse<Partial<InterpretationResult>>(result.content);
  if (!parsed || !parsed.intent) {
    return heuristicInterpret(message, context);
  }

  const allowedIntents: QueryIntent[] = [
    'disease_help',
    'prevention',
    'treatment_guidance',
    'weather_risk',
    'service_status',
    'contacts',
    'out_of_scope',
  ];
  const intent = allowedIntents.includes(parsed.intent as QueryIntent)
    ? (parsed.intent as QueryIntent)
    : 'disease_help';

  const mergedCrop = (parsed.crop || context.crop || '').trim();
  const mergedLocation = (parsed.location || context.location || '').trim();
  const symptoms = Array.isArray(parsed.symptoms)
    ? parsed.symptoms.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    : [];

  if (context.symptomArea && !symptoms.some((s) => s.toLowerCase().includes(context.symptomArea))) {
    symptoms.push(context.symptomArea);
  }

  return {
    intent,
    crop: mergedCrop,
    symptoms,
    location: mergedLocation,
    confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.75,
    needs_clarification: Boolean(parsed.needs_clarification),
    missing_info: Array.isArray(parsed.missing_info) ? parsed.missing_info : [],
  };
}

function buildClarifyingQuestion(interp: InterpretationResult): string {
  if (interp.intent === 'weather_risk' && !interp.location) {
    return 'Which village, town, or district should I check the 3-day weather fungal risk for?';
  }
  if (!interp.crop && interp.symptoms.length === 0) {
    return 'Which crop is affected, and what symptoms do you see (for example: leaf spots, yellowing, curling, white powder, or wilting)?';
  }
  if (!interp.crop) {
    return `Which crop is showing these symptoms (${interp.symptoms.slice(0, 3).join(', ')})?`;
  }
  return `What specific symptoms are you seeing on your ${interp.crop} (for example: spot colour, white growth, wilting, or curling) and on which part of the plant?`;
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method && req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      message?: unknown;
      context?: unknown;
      history?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      const errResp: ChatApiResponse = {
        kind: 'error',
        code: 'invalid_request',
        message: 'Please enter a crop question or symptom description before sending.',
        safetyNotice: PERSISTENT_SAFETY_NOTICE,
      };
      res.status(400).json(errResp);
      return;
    }

    if (message.length > 2000) {
      const errResp: ChatApiResponse = {
        kind: 'error',
        code: 'invalid_request',
        message: 'Your message is too long. Please shorten it to under 2,000 characters.',
        safetyNotice: PERSISTENT_SAFETY_NOTICE,
      };
      res.status(400).json(errResp);
      return;
    }

    const context = normalizeContext(body.context);
    const history = normalizeHistory(body.history);

    // 1. SAFETY SCREENING (works with no model; optional MODERATION_MODEL <= 2s)
    const safety = await screenSafety(message);
    if (safety.status === 'emergency') {
      const resp: ChatApiResponse = {
        kind: 'emergency',
        title: safety.title,
        message: safety.message,
        instructions: safety.instructions,
        contacts: ESCALATION_CONTACTS,
        safetyNotice: PERSISTENT_SAFETY_NOTICE,
      };
      res.status(200).json(resp);
      return;
    }

    if (safety.status === 'blocked') {
      const resp: ChatApiResponse = {
        kind: 'blocked',
        title: safety.title,
        message: safety.message,
        contacts: ESCALATION_CONTACTS,
        safetyNotice: PERSISTENT_SAFETY_NOTICE,
      };
      res.status(200).json(resp);
      return;
    }

    // 2. INTERPRET QUERY (1st Groq call)
    const interp = await interpretQuery(message, context, history);

    // 3. CLARIFICATION GATE (max 1 short clarifying question)
    const isDiseaseIntent =
      interp.intent === 'disease_help' ||
      interp.intent === 'prevention' ||
      interp.intent === 'treatment_guidance';

    const lacksDiseaseContext =
      isDiseaseIntent &&
      ((!interp.crop && interp.symptoms.length === 0) ||
        (interp.needs_clarification && interp.symptoms.length === 0 && message.split(/\s+/).length <= 6));

    const lacksWeatherLocation = interp.intent === 'weather_risk' && !interp.location;

    if (lacksDiseaseContext || lacksWeatherLocation) {
      const resp: ChatApiResponse = {
        kind: 'clarification',
        question: buildClarifyingQuestion(interp),
        safetyNotice: PERSISTENT_SAFETY_NOTICE,
      };
      res.status(200).json(resp);
      return;
    }

    // 4. RETRIEVE TOP 4 CHUNKS FROM KB
    const retrievalQuery = [
      message,
      interp.crop,
      interp.symptoms.join(' '),
      context.symptomArea,
      context.growthStage,
    ]
      .filter(Boolean)
      .join(' ');

    const chunks: KBChunk[] = retrieveKBChunks(retrievalQuery, 4);

    if (
      interp.intent === 'out_of_scope' ||
      (isDiseaseIntent && chunks.length === 0)
    ) {
      const resp: ChatApiResponse = {
        kind: 'not_covered',
        message:
          'This topic is not covered in the Leafwise crop disease knowledge base. For reliable guidance tailored to your field, please contact the Kisan Call Centre or your nearest Krishi Vigyan Kendra.',
        contacts: ESCALATION_CONTACTS,
        safetyNotice: PERSISTENT_SAFETY_NOTICE,
      };
      res.status(200).json(resp);
      return;
    }

    // 5. FUNCTION CALLING (Groq tool calling, server-side execution)
    let weatherRisk: WeatherRiskResult | undefined;
    let serviceStatus: ServiceStatusResult | undefined;
    let contactsCalled = false;
    const toolLogs: string[] = [];

    const shouldConsiderTools =
      interp.intent === 'weather_risk' ||
      interp.intent === 'service_status' ||
      interp.intent === 'contacts' ||
      Boolean(interp.location);

    if (shouldConsiderTools) {
      const toolMessages: GroqMessage[] = [
        {
          role: 'system',
          content:
            'Decide whether live tools are needed for the user request. Call get_weather_risk(location) for weather/blight/fungal risk questions or when a location is asked about. Call get_service_status() for service availability or helpline hours questions. Call get_contacts() when the user asks who to call or needs extension/sample submission contacts. Only call relevant tools.',
        },
        {
          role: 'user',
          content: `Query: ${message}\nDetected intent: ${interp.intent}\nLocation: ${
            interp.location || '(none)'
          }\nCrop: ${interp.crop || '(none)'}`,
        },
      ];

      try {
        const toolTurn = await callGroq({
          messages: toolMessages,
          temperature: 0,
          maxTokens: 300,
          tools: GROQ_TOOLS,
          toolChoice: 'auto',
          timeoutMs: 12000,
        });

        for (const tc of toolTurn.toolCalls) {
          const fnName = tc.function?.name;
          const args = safeJsonParse<Record<string, unknown>>(tc.function?.arguments || '{}') ?? {};
          try {
            if (fnName === 'get_weather_risk') {
              const loc =
                (typeof args.location === 'string' && args.location.trim()) || interp.location;
              if (loc) {
                weatherRisk = await getWeatherRisk(loc);
                toolLogs.push(`get_weather_risk(${loc}): ${JSON.stringify(weatherRisk)}`);
              }
            } else if (fnName === 'get_service_status') {
              serviceStatus = await getServiceStatus();
              toolLogs.push(`get_service_status(): ${JSON.stringify(serviceStatus)}`);
            } else if (fnName === 'get_contacts') {
              contactsCalled = true;
              const list = getContacts();
              toolLogs.push(`get_contacts(): ${JSON.stringify(list)}`);
            }
          } catch (toolErr) {
            toolLogs.push(
              `Tool ${fnName} failed: ${toolErr instanceof Error ? toolErr.message : 'unknown error'}`
            );
          }
        }
      } catch {
        // If the tool-planning step fails transiently, fall back below for explicit tool intents
      }

      // Deterministic safety net for explicit live-data intents
      if (interp.intent === 'weather_risk' && !weatherRisk && interp.location) {
        weatherRisk = await getWeatherRisk(interp.location);
        toolLogs.push(`get_weather_risk(${interp.location}): ${JSON.stringify(weatherRisk)}`);
      }
      if (interp.intent === 'service_status' && !serviceStatus) {
        serviceStatus = await getServiceStatus();
        toolLogs.push(`get_service_status(): ${JSON.stringify(serviceStatus)}`);
      }
      if (interp.intent === 'contacts' && !contactsCalled) {
        contactsCalled = true;
        toolLogs.push(`get_contacts(): ${JSON.stringify(getContacts())}`);
      }
    }

    // 6. ANSWER GENERATION (2nd Groq call, strictly grounded in KB chunks + tool results)
    const kbContextText =
      chunks.length > 0
        ? chunks
            .map(
              (c, i) =>
                `[KB-${i + 1}] Title: ${c.title} | Category: ${c.category} | Crops: ${c.crops.join(
                  ', '
                )} | Source: ${c.sourceLabel} | Updated: ${c.updated}\n${c.text}`
            )
            .join('\n\n')
        : '(No specific disease KB chunks matched; rely strictly on verified tool results and escalation contacts.)';

    const toolContextText =
      toolLogs.length > 0 ? toolLogs.join('\n\n') : '(No live tools were executed.)';

    const answerSystemPrompt = `You are Leafwise, a practical agricultural information assistant for India.
Answer ONLY using the retrieved KB excerpts and verified tool outputs below. Never invent facts, chemical brand names, active ingredients, or spray dosages.

STRICT RULES:
1. Language: Reply in the same language as the user's message (e.g., Hindi, Kannada, Marathi, Tamil, Telugu, or English), keeping crop and disease names clear.
2. Tentative wording: Always use "likely", "could be", or "consistent with" wording. Never claim a definite or confirmed diagnosis.
3. No chemicals or doses: NEVER recommend any chemical pesticide/fungicide name or dosage. Always state to ask the local agriculture extension office / Krishi Vigyan Kendra for approved product and dose advice.
4. Weather risk disclaimer: If reporting weather risk from get_weather_risk, explicitly state it is indicative only, not a forecast of disease.
5. Output STRICT JSON ONLY matching:
{
  "summary": "2-3 clear sentences directly answering the user",
  "likely_issues": [
    { "name": "string", "confidence_label": "Possible match" | "Moderate match" | "Lower match" | "Weather advisory" | "Service info", "why": "short reason from symptoms or weather" }
  ],
  "steps": ["numbered action step 1", "step 2", ...],
  "prevention": ["prevention practice 1", "practice 2", ...],
  "when_to_escalate": "short practical guidance on when to contact KVK / KCC 1800-180-1551 / 112",
  "sources": [
    { "title": "exact title from KB or Open-Meteo", "date": "exact updated date or fetched timestamp" }
  ]
}`;

    const answerUserPrompt = `User Message: ${message}
Field Context: crop="${interp.crop || 'unspecified'}", location="${
      interp.location || 'unspecified'
    }", growthStage="${context.growthStage || 'unspecified'}", symptomArea="${
      context.symptomArea || 'unspecified'
    }", urgency="${context.urgency}", reportingFrom="${context.reportingFrom || 'unspecified'}"

Retrieved Knowledge Base Chunks:
${kbContextText}

Tool Results:
${toolContextText}

Verified Contacts:
${JSON.stringify(ESCALATION_CONTACTS)}`;

    const answerCall = await callGroq({
      messages: [
        { role: 'system', content: answerSystemPrompt },
        { role: 'user', content: answerUserPrompt },
      ],
      temperature: 0.2,
      maxTokens: 1100,
      jsonMode: true,
      timeoutMs: 16000,
    });

    const parsedAnswer = safeJsonParse<Partial<AdvisoryPayload>>(answerCall.content);

    // Build deduplicated authoritative sources from retrieved chunks + live tools
    const authoritativeSources: { title: string; date: string; sourceLabel?: string }[] = [];
    const seenSourceTitles = new Set<string>();
    for (const c of chunks) {
      if (!seenSourceTitles.has(c.title)) {
        seenSourceTitles.add(c.title);
        authoritativeSources.push({
          title: c.title,
          date: c.updated,
          sourceLabel: c.sourceLabel,
        });
      }
    }
    if (weatherRisk && !weatherRisk.error) {
      authoritativeSources.push({
        title: `Open-Meteo Weather Feed (${weatherRisk.locationLabel})`,
        date: weatherRisk.fetchedAt,
        sourceLabel: 'Open-Meteo',
      });
    }
    if (serviceStatus) {
      authoritativeSources.push({
        title: 'Leafwise Service & Advisory Desk Status',
        date: serviceStatus.checkedAt,
        sourceLabel: 'Live check',
      });
    }
    if (authoritativeSources.length === 0) {
      authoritativeSources.push({
        title: 'Verified India Agricultural Escalation Directory',
        date: '2026-11-15',
        sourceLabel: 'Leafwise sample advisory (demo content)',
      });
    }

    const advisory: AdvisoryPayload = {
      summary:
        typeof parsedAnswer?.summary === 'string' && parsedAnswer.summary.trim()
          ? parsedAnswer.summary.trim()
          : 'Based on the available information, please review the likely possibilities and field steps below, and verify with your nearest Krishi Vigyan Kendra.',
      likely_issues: Array.isArray(parsedAnswer?.likely_issues)
        ? parsedAnswer.likely_issues
            .filter((i) => i && typeof i.name === 'string')
            .slice(0, 4)
            .map((i) => ({
              name: i.name,
              confidence_label: i.confidence_label || 'Possible match',
              why: i.why || '',
            }))
        : [],
      steps: Array.isArray(parsedAnswer?.steps)
        ? parsedAnswer.steps
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .map((s) => s.trim().replace(/^\d+[.)]\s*/, ''))
        : [],
      prevention: Array.isArray(parsedAnswer?.prevention)
        ? parsedAnswer.prevention.filter(
            (s): s is string => typeof s === 'string' && s.trim().length > 0
          )
        : [],
      when_to_escalate:
        typeof parsedAnswer?.when_to_escalate === 'string' && parsedAnswer.when_to_escalate.trim()
          ? parsedAnswer.when_to_escalate.trim()
          : 'If symptoms spread rapidly across the plot or affect young shoots/fruit, take a fresh sample to your nearest Krishi Vigyan Kendra or call Kisan Call Centre at 1800-180-1551.',
      sources: authoritativeSources,
    };

    const finalResponse: ChatApiResponse = {
      kind: 'advisory',
      advisory,
      weatherRisk,
      serviceStatus,
      contacts: ESCALATION_CONTACTS,
      safetyNotice: PERSISTENT_SAFETY_NOTICE,
    };

    res.status(200).json(finalResponse);
  } catch (err) {
    if (err instanceof GroqApiError) {
      const resp: ChatApiResponse = {
        kind: 'error',
        code: err.code,
        message: err.message,
        safetyNotice: PERSISTENT_SAFETY_NOTICE,
      };
      res.status(err.statusCode).json(resp);
      return;
    }

    const resp: ChatApiResponse = {
      kind: 'error',
      code: 'internal_error',
      message: 'Something unexpected happened while preparing the advisory. Please try again.',
      safetyNotice: PERSISTENT_SAFETY_NOTICE,
    };
    res.status(500).json(resp);
  }
}
