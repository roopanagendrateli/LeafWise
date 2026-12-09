import { ADVISORY_DESK_HOURS, ESCALATION_CONTACTS } from './contacts.js';
import type { GroqToolDefinition } from './groq.js';
import type { ContactEntry, ServiceStatusResult, WeatherRiskResult } from './types.js';

interface OpenMeteoGeoResult {
  name: string;
  latitude: number;
  longitude: number;
  country_code?: string;
  country?: string;
  admin1?: string;
}

interface OpenMeteoForecastResponse {
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    relative_humidity_2m?: number[];
    precipitation?: number[];
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

async function fetchWithTimeout(url: string, timeoutMs = 6000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function getWeatherRisk(locationInput: string): Promise<WeatherRiskResult> {
  const query = locationInput.trim();
  const fetchedAt = new Date().toISOString();

  if (!query) {
    return {
      locationQuery: '',
      locationLabel: 'Unknown location',
      fetchedAt,
      disclaimer: 'Indicative only, not a forecast of disease',
      error: 'No location was provided to check weather risk.',
    };
  }

  try {
    let chosen: OpenMeteoGeoResult | undefined;
    const coordMatch = query.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);

    if (coordMatch) {
      const lat = Number(coordMatch[1]);
      const lon = Number(coordMatch[2]);
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        chosen = {
          name: `Field Coordinates (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
          latitude: lat,
          longitude: lon,
        };
      }
    }

    if (!chosen) {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        query
      )}&count=5&language=en&format=json`;
      const geoRes = await fetchWithTimeout(geoUrl, 6000);

      if (!geoRes.ok) {
        return {
          locationQuery: query,
          locationLabel: query,
          fetchedAt,
          disclaimer: 'Indicative only, not a forecast of disease',
          error: `Open-Meteo geocoding returned status ${geoRes.status}.`,
        };
      }

      const geoJson = (await geoRes.json()) as { results?: OpenMeteoGeoResult[] };
      const results = geoJson.results ?? [];

      if (results.length === 0) {
        return {
          locationQuery: query,
          locationLabel: query,
          fetchedAt,
          disclaimer: 'Indicative only, not a forecast of disease',
          error: `Could not find coordinates for "${query}". Try a nearby district or city name (e.g., Nashik, Pune, Ludhiana).`,
        };
      }

      chosen = results.find((r) => r.country_code === 'IN') ?? results[0];
    }

    const labelParts = [chosen.name, chosen.admin1, chosen.country].filter(Boolean);
    const locationLabel = labelParts.join(', ');

    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${chosen.latitude}&longitude=${chosen.longitude}&hourly=temperature_2m,relative_humidity_2m,precipitation&forecast_days=3&timezone=auto`;
    const fcRes = await fetchWithTimeout(forecastUrl, 6500);

    if (!fcRes.ok) {
      return {
        locationQuery: query,
        locationLabel,
        latitude: chosen.latitude,
        longitude: chosen.longitude,
        fetchedAt,
        disclaimer: 'Indicative only, not a forecast of disease',
        error: `Open-Meteo forecast returned status ${fcRes.status}.`,
      };
    }

    const fcJson = (await fcRes.json()) as OpenMeteoForecastResponse;
    const temps = fcJson.hourly?.temperature_2m ?? [];
    const humidities = fcJson.hourly?.relative_humidity_2m ?? [];
    const precips = fcJson.hourly?.precipitation ?? [];

    const count = Math.min(temps.length, humidities.length, precips.length);
    if (count === 0) {
      return {
        locationQuery: query,
        locationLabel,
        latitude: chosen.latitude,
        longitude: chosen.longitude,
        fetchedAt,
        disclaimer: 'Indicative only, not a forecast of disease',
        error: 'Open-Meteo returned empty hourly weather arrays.',
      };
    }

    let sumTemp = 0;
    let sumHumidity = 0;
    let totalPrecip = 0;
    let favorableHours = 0;
    let wetHours = 0;

    for (let i = 0; i < count; i++) {
      const t = temps[i] ?? 0;
      const h = humidities[i] ?? 0;
      const p = precips[i] ?? 0;
      sumTemp += t;
      sumHumidity += h;
      totalPrecip += p;
      if (t >= 15 && t <= 28 && h >= 75) {
        favorableHours += 1;
      }
      if (p > 0.2 || h >= 85) {
        wetHours += 1;
      }
    }

    const avgTempC = Number((sumTemp / count).toFixed(1));
    const avgHumidityPct = Math.round(sumHumidity / count);
    const totalPrecipMm = Number(totalPrecip.toFixed(1));

    // Indicative fungal-disease score (0-100) from humidity, rain/leaf-wetness, and favorable temp band
    const humidityPoints = clamp((avgHumidityPct - 42) * 1.05, 0, 45);
    const precipPoints = clamp(totalPrecipMm * 1.4, 0, 22) + clamp((wetHours / count) * 18, 0, 10);
    const tempBandPoints = clamp((favorableHours / count) * 35, 0, 23);
    const riskScore = Math.round(clamp(humidityPoints + precipPoints + tempBandPoints, 4, 98));

    const riskLevel: 'low' | 'moderate' | 'high' =
      riskScore >= 64 ? 'high' : riskScore >= 36 ? 'moderate' : 'low';

    return {
      locationQuery: query,
      locationLabel,
      latitude: chosen.latitude,
      longitude: chosen.longitude,
      avgHumidityPct,
      avgTempC,
      totalPrecipMm,
      hoursFavorableTemp: favorableHours,
      riskLevel,
      riskScore,
      fetchedAt: new Date().toISOString(),
      disclaimer: 'Indicative only, not a forecast of disease',
    };
  } catch (err) {
    return {
      locationQuery: query,
      locationLabel: query,
      fetchedAt,
      disclaimer: 'Indicative only, not a forecast of disease',
      error:
        err instanceof Error && err.name === 'AbortError'
          ? 'Open-Meteo weather lookup timed out.'
          : 'Unable to reach Open-Meteo weather service right now.',
    };
  }
}

export async function getServiceStatus(): Promise<ServiceStatusResult> {
  const checkedAt = new Date().toISOString();
  const started = Date.now();
  let weatherFeed: 'operational' | 'degraded' = 'degraded';
  let weatherLatencyMs: number | undefined;

  try {
    const res = await fetchWithTimeout(
      'https://api.open-meteo.com/v1/forecast?latitude=20.5937&longitude=78.9629&current=temperature_2m',
      4500
    );
    if (res.ok) {
      weatherFeed = 'operational';
      weatherLatencyMs = Date.now() - started;
    }
  } catch {
    weatherFeed = 'degraded';
  }

  return {
    weatherFeed,
    weatherLatencyMs,
    advisoryDeskHours: ADVISORY_DESK_HOURS,
    kccHours: '24x7 Emergency (112) · KCC 06:00–22:00 IST daily',
    checkedAt,
  };
}

export function getContacts(): ContactEntry[] {
  return ESCALATION_CONTACTS;
}

export const GROQ_TOOLS: GroqToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'get_weather_risk',
      description:
        'Fetch 3-day Open-Meteo weather data (temperature, relative humidity, precipitation) for an Indian town, city, or district and compute an indicative fungal-disease risk score (0-100).',
      parameters: {
        type: 'object',
        properties: {
          location: {
            type: 'string',
            description: 'City, town, or district name (e.g. "Nashik", "Pune", "Ludhiana").',
          },
        },
        required: ['location'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_service_status',
      description:
        'Check live reachability of the Open-Meteo weather feed and return official advisory desk and Kisan Call Centre hours.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_contacts',
      description:
        'Return verified Indian agricultural escalation contacts (Emergency 112, Kisan Call Centre 1800-180-1551, Farmers Portal, ICAR, and Krishi Vigyan Kendra guidance).',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
];
