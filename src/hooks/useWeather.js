import { HOME } from '../data';
import { getJSON, useCachedFetch } from './useCachedFetch';

const TTL = 15 * 60 * 1000;

// WMO weather interpretation codes, as used by Open-Meteo.
const CODES = [
  [[0], 'Clear', 'sun'],
  [[1, 2], 'Partly cloudy', 'partly'],
  [[3], 'Overcast', 'cloud'],
  [[45, 48], 'Foggy', 'fog'],
  [[51, 53, 55, 56, 57], 'Drizzle', 'rain'],
  [[61, 63, 65, 66, 67, 80, 81, 82], 'Rain', 'rain'],
  [[71, 73, 75, 77, 85, 86], 'Snow', 'snow'],
  [[95, 96, 99], 'Thunderstorms', 'storm'],
];

export function describeWeather(code) {
  const match = CODES.find(([codes]) => codes.includes(code));
  return match ? { label: match[1], kind: match[2] } : { label: 'Weather', kind: 'cloud' };
}

async function fetchWeather() {
  const params = new URLSearchParams({
    latitude: HOME.lat,
    longitude: HOME.lon,
    current: 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    timezone: HOME.timeZone,
    forecast_days: 1,
  });
  const json = await getJSON(`https://api.open-meteo.com/v1/forecast?${params}`);
  return {
    temp: Math.round(json.current.temperature_2m),
    feels: Math.round(json.current.apparent_temperature),
    wind: Math.round(json.current.wind_speed_10m),
    code: json.current.weather_code,
    isDay: json.current.is_day === 1,
    high: Math.round(json.daily.temperature_2m_max[0]),
    low: Math.round(json.daily.temperature_2m_min[0]),
  };
}

export function useWeather() {
  return useCachedFetch('aero:weather:v1', fetchWeather, TTL);
}
