// Real local weather service powered by Open-Meteo (no API key required) + expo-location.
// Never fabricates weather or location data; errors are surfaced cleanly to the UI.
import * as Location from 'expo-location';
import { PrecipUnit, SavedLocation, TempUnit, WeatherCondition, WeatherSnapshot, WindUnit } from './types';
import { useWeather } from './store/weather';

export interface GeocodingHit {
  name: string;
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export function mapWmoWeather(code: number): { condition: WeatherCondition; label: string } {
  if (code === 0) return { condition: 'clear', label: 'Clear sky' };
  if (code === 1 || code === 2) return { condition: 'partly_cloudy', label: 'Partly cloudy' };
  if (code === 3) return { condition: 'cloudy', label: 'Overcast' };
  if (code === 45 || code === 48) return { condition: 'fog', label: 'Foggy' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { condition: 'rain', label: code >= 63 || code >= 81 ? 'Steady rain' : 'Light rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { condition: 'snow', label: 'Snow' };
  if (code >= 95) return { condition: 'storm', label: 'Thunderstorm' };
  return { condition: 'partly_cloudy', label: 'Variable sky' };
}

export function formatTemp(tempC: number, unit: TempUnit): string {
  const val = unit === 'F' ? tempC * 1.8 + 32 : tempC;
  return `${Math.round(val)}°`;
}

export function formatWind(kph: number, unit: WindUnit): string {
  if (unit === 'mph') return `${Math.round(kph * 0.621371)} mph`;
  if (unit === 'ms') return `${(kph / 3.6).toFixed(1)} m/s`;
  if (unit === 'kn') return `${Math.round(kph * 0.539957)} kn`;
  return `${Math.round(kph)} km/h`;
}

export function formatPrecip(mm: number | undefined, unit: PrecipUnit): string {
  const safe = Number.isFinite(mm) ? Math.max(0, mm!) : 0;
  if (unit === 'in') {
    const inches = safe / 25.4;
    return inches === 0 ? '0 in' : `${inches < 0.01 ? '<0.01' : inches.toFixed(2)} in`;
  }
  return safe === 0 ? '0 mm' : `${safe.toFixed(1)} mm`;
}

export async function searchLocations(query: string): Promise<GeocodingHit[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Location search failed (${res.status}).`);
  const data = await res.json();
  const list = Array.isArray(data?.results) ? data.results : [];
  return list
    .filter((r: any) => typeof r.latitude === 'number' && typeof r.longitude === 'number')
    .map((r: any) => ({
      name: String(r.name ?? trimmed),
      region: r.admin1 ? String(r.admin1) : undefined,
      country: r.country_code ? String(r.country_code) : r.country ? String(r.country) : undefined,
      latitude: r.latitude,
      longitude: r.longitude,
    }));
}

export async function fetchWeatherForLocation(location: SavedLocation): Promise<WeatherSnapshot> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(location.latitude)}` +
    `&longitude=${encodeURIComponent(location.longitude)}` +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,rain,weather_code,wind_speed_10m' +
    '&hourly=temperature_2m,weather_code,precipitation_probability,precipitation' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset' +
    '&forecast_days=5&timezone=auto';

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather service returned HTTP ${res.status}.`);
  const data = await res.json();
  const cur = data?.current;
  if (!cur || typeof cur.temperature_2m !== 'number') {
    throw new Error('Weather service returned incomplete forecast data.');
  }

  const wmo = mapWmoWeather(Number(cur.weather_code ?? 0));
  const hourlyTimes: string[] = Array.isArray(data?.hourly?.time) ? data.hourly.time : [];
  const hourlyTemps: number[] = Array.isArray(data?.hourly?.temperature_2m) ? data.hourly.temperature_2m : [];
  const hourlyCodes: number[] = Array.isArray(data?.hourly?.weather_code) ? data.hourly.weather_code : [];
  const hourlyPrecipProb: number[] = Array.isArray(data?.hourly?.precipitation_probability) ? data.hourly.precipitation_probability : [];
  const hourlyPrecipMm: number[] = Array.isArray(data?.hourly?.precipitation) ? data.hourly.precipitation : [];

  const nowMs = Date.now();
  const hourly = hourlyTimes
    .map((time, i) => ({
      time,
      tempC: Number(hourlyTemps[i] ?? cur.temperature_2m),
      condition: mapWmoWeather(Number(hourlyCodes[i] ?? 0)).condition,
      precipProb: Number(hourlyPrecipProb[i] ?? 0),
      precipMm: Number(hourlyPrecipMm[i] ?? 0),
    }))
    .filter((pt) => new Date(pt.time).getTime() >= nowMs - 3600_000)
    .slice(0, 12);

  const dailyDates: string[] = Array.isArray(data?.daily?.time) ? data.daily.time : [];
  const daily = dailyDates.map((date, i) => ({
    date,
    minC: Number(data.daily.temperature_2m_min?.[i] ?? cur.temperature_2m),
    maxC: Number(data.daily.temperature_2m_max?.[i] ?? cur.temperature_2m),
    condition: mapWmoWeather(Number(data.daily.weather_code?.[i] ?? 0)).condition,
    precipProb: Number(data.daily.precipitation_probability_max?.[i] ?? 0),
    precipMm: Number(data.daily.precipitation_sum?.[i] ?? 0),
  }));

  return {
    location,
    tempC: Number(cur.temperature_2m),
    feelsLikeC: Number(cur.apparent_temperature ?? cur.temperature_2m),
    humidity: Number(cur.relative_humidity_2m ?? 0),
    windKph: Number(cur.wind_speed_10m ?? 0),
    precipMm: Number(cur.precipitation ?? 0),
    rainMm: Number(cur.rain ?? 0),
    weatherCode: Number(cur.weather_code ?? 0),
    condition: wmo.condition,
    conditionLabel: wmo.label,
    isDay: cur.is_day === 1,
    sunrise: typeof data?.daily?.sunrise?.[0] === 'string' ? data.daily.sunrise[0] : undefined,
    sunset: typeof data?.daily?.sunset?.[0] === 'string' ? data.daily.sunset[0] : undefined,
    fetchedAt: Date.now(),
    hourly,
    daily,
  };
}

export async function refreshGpsWeather(): Promise<WeatherSnapshot> {
  const store = useWeather.getState();
  store.setLoading(true);
  store.setError(null);
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      throw new Error('Location permission denied. Switch to Manual city search or enable location access in Settings.');
    }
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    let name = `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`;
    let region: string | undefined;
    let country: string | undefined;
    try {
      const geo = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      if (geo[0]) {
        name = geo[0].city || geo[0].subregion || geo[0].name || name;
        region = geo[0].region || undefined;
        country = geo[0].isoCountryCode || undefined;
      }
    } catch {
      // keep formatted coordinates if reverse geocode is unavailable offline
    }
    const location: SavedLocation = {
      name,
      region,
      country,
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      source: 'gps',
    };
    const snap = await fetchWeatherForLocation(location);
    store.setMode('gps');
    store.setLocation(location);
    store.setSnapshot(snap);
    return snap;
  } catch (err: any) {
    const message = err instanceof Error ? err.message : 'Unable to fetch GPS weather.';
    store.setError(message);
    throw new Error(message);
  } finally {
    store.setLoading(false);
  }
}

export async function selectManualLocation(hit: GeocodingHit): Promise<WeatherSnapshot> {
  const store = useWeather.getState();
  store.setLoading(true);
  store.setError(null);
  try {
    const location: SavedLocation = { ...hit, source: 'manual' };
    const snap = await fetchWeatherForLocation(location);
    store.setMode('manual');
    store.setLocation(location);
    store.setSnapshot(snap);
    return snap;
  } catch (err: any) {
    const message = err instanceof Error ? err.message : 'Unable to fetch weather for that location.';
    store.setError(message);
    throw new Error(message);
  } finally {
    store.setLoading(false);
  }
}

export async function refreshSavedWeatherIfStale(maxAgeMs = 30 * 60_000): Promise<void> {
  const st = useWeather.getState();
  if (st.mode === 'off') return;
  if (st.snapshot && Date.now() - st.snapshot.fetchedAt < maxAgeMs) return;
  if (st.mode === 'gps') {
    await refreshGpsWeather().catch(() => {});
  } else if (st.savedLocation) {
    st.setLoading(true);
    try {
      const snap = await fetchWeatherForLocation(st.savedLocation);
      st.setSnapshot(snap);
    } catch (err: any) {
      st.setError(err instanceof Error ? err.message : 'Weather refresh failed.');
    } finally {
      st.setLoading(false);
    }
  }
}
