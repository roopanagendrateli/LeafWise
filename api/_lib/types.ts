export type UrgencyLevel = 'watching' | 'spreading' | 'emergency';
export type ReportingFrom = '' | 'phone' | 'farm_sensor' | 'extension_office';

export interface FieldContext {
  crop: string;
  location: string;
  growthStage: string;
  symptomArea: string;
  urgency: UrgencyLevel;
  reportingFrom: ReportingFrom;
}

export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface KBArticle {
  id: string;
  title: string;
  category: string;
  crops: string[];
  symptoms: string[];
  text: string;
  sourceLabel: string;
  updated: string;
}

export interface KBChunk {
  chunkId: string;
  articleId: string;
  title: string;
  category: string;
  crops: string[];
  symptoms: string[];
  text: string;
  sourceLabel: string;
  updated: string;
  score: number;
}

export interface ContactEntry {
  id: string;
  name: string;
  role: string;
  phone?: string;
  url?: string;
  hours: string;
  note: string;
}

export interface WeatherRiskResult {
  locationQuery: string;
  locationLabel: string;
  latitude?: number;
  longitude?: number;
  avgHumidityPct?: number;
  avgTempC?: number;
  totalPrecipMm?: number;
  hoursFavorableTemp?: number;
  riskLevel?: 'low' | 'moderate' | 'high';
  riskScore?: number;
  fetchedAt: string;
  disclaimer: string;
  error?: string;
}

export interface ServiceStatusResult {
  weatherFeed: 'operational' | 'degraded';
  weatherLatencyMs?: number;
  advisoryDeskHours: string;
  kccHours: string;
  checkedAt: string;
}

export type QueryIntent =
  | 'disease_help'
  | 'prevention'
  | 'treatment_guidance'
  | 'weather_risk'
  | 'service_status'
  | 'contacts'
  | 'out_of_scope';

export interface InterpretationResult {
  intent: QueryIntent;
  crop: string;
  symptoms: string[];
  location: string;
  confidence: number;
  needs_clarification: boolean;
  missing_info: string[];
}

export interface LikelyIssue {
  name: string;
  confidence_label: string;
  why: string;
}

export interface AdvisorySource {
  title: string;
  date: string;
  sourceLabel?: string;
}

export interface AdvisoryPayload {
  summary: string;
  likely_issues: LikelyIssue[];
  steps: string[];
  prevention: string[];
  when_to_escalate: string;
  sources: AdvisorySource[];
}

export type ChatApiResponse =
  | {
      kind: 'emergency';
      title: string;
      message: string;
      instructions: string[];
      contacts: ContactEntry[];
      safetyNotice: string;
    }
  | {
      kind: 'blocked';
      title: string;
      message: string;
      contacts: ContactEntry[];
      safetyNotice: string;
    }
  | {
      kind: 'clarification';
      question: string;
      safetyNotice: string;
    }
  | {
      kind: 'not_covered';
      message: string;
      contacts: ContactEntry[];
      safetyNotice: string;
    }
  | {
      kind: 'advisory';
      advisory: AdvisoryPayload;
      weatherRisk?: WeatherRiskResult;
      serviceStatus?: ServiceStatusResult;
      contacts: ContactEntry[];
      safetyNotice: string;
    }
  | {
      kind: 'error';
      code: string;
      message: string;
      safetyNotice: string;
    };

export interface HealthApiResponse {
  ok: boolean;
  status:
    | 'ok'
    | 'missing_key'
    | 'invalid_key'
    | 'model_not_found'
    | 'rate_limited'
    | 'network_error';
  message: string;
  model: string;
  weatherFeed: 'operational' | 'degraded';
  advisoryDeskHours: string;
  checkedAt: string;
}
