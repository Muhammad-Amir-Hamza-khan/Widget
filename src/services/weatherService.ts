import type { GeoLocationResult, WeatherData } from '../types/dreamdesk';

const WMO_DESCRIPTIONS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Moderate showers',
  82: 'Violent showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Heavy thunderstorm',
};

export function describeWeatherCode(code: number): string {
  return WMO_DESCRIPTIONS[code] ?? 'Variable clouds';
}

export function formatTemperature(celsius: number, unit: 'C' | 'F'): string {
  const value = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°`;
}

function isPackagedFileOrigin(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}

async function searchCitiesDirectOpenMeteo(trimmed: string): Promise<GeoLocationResult[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Location lookup failed (${res.status})`);
  }
  const data = (await res.json()) as { results?: GeoLocationResult[] };
  return data.results ?? [];
}

async function fetchForecastDirectOpenMeteo(params: {
  latitude: number;
  longitude: number;
  city: string;
  country?: string;
}): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    params.latitude
  )}&longitude=${encodeURIComponent(
    params.longitude
  )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

  const upstream = await fetch(url);
  if (!upstream.ok) {
    throw new Error(`Open-Meteo forecast failed (${upstream.status})`);
  }

  const raw = (await upstream.json()) as {
    current?: {
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      is_day: number;
      weather_code: number;
      wind_speed_10m: number;
    };
    daily?: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
    };
  };

  if (!raw.current || !raw.daily) {
    throw new Error('Incomplete weather payload from Open-Meteo');
  }

  const forecast = raw.daily.time.slice(1, 5).map((date, idx) => ({
    date,
    weatherCode: raw.daily!.weather_code[idx + 1] ?? 0,
    tempMax: raw.daily!.temperature_2m_max[idx + 1] ?? raw.current!.temperature_2m,
    tempMin: raw.daily!.temperature_2m_min[idx + 1] ?? raw.current!.temperature_2m,
  }));

  return {
    city: params.city,
    country: params.country || undefined,
    latitude: params.latitude,
    longitude: params.longitude,
    temperature: raw.current.temperature_2m,
    apparentTemperature: raw.current.apparent_temperature,
    humidity: raw.current.relative_humidity_2m,
    windSpeedKmh: raw.current.wind_speed_10m,
    weatherCode: raw.current.weather_code,
    isDay: raw.current.is_day === 1,
    forecast,
    updatedAt: Date.now(),
  };
}

export async function searchWeatherCities(query: string): Promise<GeoLocationResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  if (isPackagedFileOrigin()) {
    return searchCitiesDirectOpenMeteo(trimmed);
  }

  try {
    const url = `/api/weather/search?q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as { results?: GeoLocationResult[] };
      return data.results ?? [];
    }
  } catch {
    // Fall through to direct Open-Meteo HTTPS lookup
  }

  return searchCitiesDirectOpenMeteo(trimmed);
}

export async function fetchWeatherForecast(params: {
  latitude: number;
  longitude: number;
  city: string;
  country?: string;
}): Promise<WeatherData> {
  if (isPackagedFileOrigin()) {
    return fetchForecastDirectOpenMeteo(params);
  }

  try {
    const url = `/api/weather?lat=${encodeURIComponent(params.latitude)}&lon=${encodeURIComponent(
      params.longitude
    )}&city=${encodeURIComponent(params.city)}&country=${encodeURIComponent(params.country ?? '')}`;
    const res = await fetch(url);
    if (res.ok) {
      return (await res.json()) as WeatherData;
    }
  } catch {
    // Fall through to direct Open-Meteo HTTPS forecast
  }

  return fetchForecastDirectOpenMeteo(params);
}
