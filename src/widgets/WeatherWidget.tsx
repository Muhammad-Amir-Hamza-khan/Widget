import { useCallback, useEffect, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  LocateFixed,
  RefreshCw,
  Search,
  Sun,
} from 'lucide-react';
import type { GeoLocationResult, WeatherData, WidgetInstance } from '../types/dreamdesk';
import {
  describeWeatherCode,
  fetchWeatherForecast,
  formatTemperature,
  searchWeatherCities,
} from '../services/weatherService';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface WeatherWidgetProps {
  widget: WidgetInstance;
}

export function WeatherConditionIcon({ code, className = 'h-7 w-7' }: { code: number; className?: string }) {
  if (code === 0 || code === 1) return <Sun className={className} />;
  if (code === 45 || code === 48) return <CloudFog className={className} />;
  if (code >= 51 && code <= 55) return <CloudDrizzle className={className} />;
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return <CloudRain className={className} />;
  if (code >= 71 && code <= 77) return <CloudSnow className={className} />;
  if (code >= 95) return <CloudLightning className={className} />;
  return <Cloud className={className} />;
}

export function WeatherWidget({ widget }: WeatherWidgetProps) {
  const updateWidget = useDreamDeskStore((s) => s.updateWidget);
  const cfg = widget.weather ?? {
    city: 'Seattle',
    country: 'United States',
    latitude: 47.6062,
    longitude: -122.3321,
    unit: 'C',
    refreshMinutes: 15,
    showForecast: true,
    autoLocationGranted: false,
  };

  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocationResult[]>([]);

  const loadWeather = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchWeatherForecast({
        latitude: cfg.latitude,
        longitude: cfg.longitude,
        city: cfg.city,
        country: cfg.country,
      });
      setData(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Open-Meteo weather');
    } finally {
      setLoading(false);
    }
  }, [cfg.latitude, cfg.longitude, cfg.city, cfg.country]);

  useEffect(() => {
    void loadWeather();
    const interval = window.setInterval(() => {
      void loadWeather();
    }, Math.max(5, cfg.refreshMinutes) * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadWeather, cfg.refreshMinutes]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    try {
      const found = await searchWeatherCities(query);
      setResults(found);
    } catch {
      setResults([]);
    }
  };

  const selectLocation = (loc: GeoLocationResult) => {
    updateWidget(widget.id, {
      weather: {
        ...cfg,
        city: loc.name,
        country: loc.country,
        latitude: loc.latitude,
        longitude: loc.longitude,
      },
    });
    setSearching(false);
    setResults([]);
    setQuery('');
  };

  const requestGeoLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is unavailable in this runtime.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateWidget(widget.id, {
          weather: {
            ...cfg,
            city: 'Current Location',
            country: undefined,
            latitude: Number(pos.coords.latitude.toFixed(4)),
            longitude: Number(pos.coords.longitude.toFixed(4)),
            autoLocationGranted: true,
          },
        });
      },
      () => {
        setError('Location permission denied. Select a city manually.');
      }
    );
  };

  return (
    <div className="flex h-full w-full flex-col justify-between p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-xs font-medium tracking-wide text-[#F5F5F5]">
            {cfg.city}
            {cfg.country ? `, ${cfg.country}` : ''}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            title="Toggle Celsius / Fahrenheit"
            onClick={() => updateWidget(widget.id, { weather: { ...cfg, unit: cfg.unit === 'C' ? 'F' : 'C' } })}
            className="rounded px-1.5 py-0.5 font-mono text-[11px] text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            °{cfg.unit}
          </button>
          <button
            type="button"
            aria-label="Search city"
            onClick={() => setSearching((s) => !s)}
            className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Use current location"
            onClick={requestGeoLocation}
            className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            <LocateFixed className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Refresh weather"
            onClick={() => void loadWeather()}
            className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {searching ? (
        <div className="my-2 flex flex-1 flex-col gap-2">
          <form onSubmit={handleSearch} className="flex gap-1.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city..."
              className="min-w-0 flex-1 rounded border border-white/15 bg-black/40 px-2.5 py-1 text-xs text-[#F5F5F5] outline-none focus:border-[#C8B795]"
            />
            <button
              type="submit"
              className="rounded bg-white/15 px-2.5 py-1 text-xs font-medium text-[#F5F5F5] hover:bg-white/25"
            >
              Find
            </button>
          </form>
          <div className="max-h-28 overflow-y-auto text-xs">
            {results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectLocation(r)}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[#F5F5F5] hover:bg-white/10"
              >
                <span className="truncate">{r.name}</span>
                <span className="ml-2 shrink-0 text-[11px] text-[#92999C]">{r.country}</span>
              </button>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-xs text-[#92999C]">
          <span className="text-red-300">{error}</span>
          <button
            type="button"
            onClick={() => void loadWeather()}
            className="rounded border border-white/15 px-3 py-1 text-xs text-[#F5F5F5] hover:bg-white/10"
          >
            Retry
          </button>
        </div>
      ) : loading && !data ? (
        <div className="flex flex-1 items-center justify-between py-3">
          <div className="h-10 w-24 animate-pulse rounded bg-white/10" />
          <div className="h-10 w-24 animate-pulse rounded bg-white/10" />
        </div>
      ) : data ? (
        <>
          <div className="my-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div style={{ color: widget.style.accentColor }}>
                <WeatherConditionIcon code={data.weatherCode} className="h-9 w-9" />
              </div>
              <div>
                <div className="font-mono text-3xl font-semibold leading-none tabular-nums" style={{ color: widget.style.textColor }}>
                  {formatTemperature(data.temperature, cfg.unit)}
                </div>
                <div className="mt-1 text-xs text-[#92999C]">{describeWeatherCode(data.weatherCode)}</div>
              </div>
            </div>
            <div className="space-y-0.5 text-right text-[11px] text-[#92999C] tabular-nums">
              <div>Wind: {Math.round(data.windSpeedKmh)} km/h</div>
              <div>Humidity: {Math.round(data.humidity)}%</div>
              <div>Feels: {formatTemperature(data.apparentTemperature, cfg.unit)}</div>
            </div>
          </div>

          {cfg.showForecast && data.forecast.length > 0 && (
            <div className="grid grid-cols-4 gap-2 border-t border-white/10 pt-2.5 text-center">
              {data.forecast.map((day) => {
                const dayLabel = new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', {
                  weekday: 'short',
                });
                return (
                  <div key={day.date} className="flex flex-col items-center gap-1">
                    <span className="text-[10px] text-[#92999C]">{dayLabel}</span>
                    <span style={{ color: widget.style.accentColor }}>
                      <WeatherConditionIcon code={day.weatherCode} className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#F5F5F5]">
                      {formatTemperature(day.tempMax, cfg.unit)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
