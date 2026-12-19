// Open-Meteo Free Weather API service (no API key required)
const CACHE_KEY = 'sl_alerts_weather_cache_v1';

export function describeWeatherCode(code) {
  if (code === 0) return { key: 'clear', icon: 'sun', isRain: false, isHeavy: false, label: { si: 'පැහැදිලි අහස', en: 'Clear Sky', ta: 'தெளிவான வானம்' } };
  if ([1, 2, 3].includes(code)) return { key: 'cloudy', icon: 'cloud-sun', isRain: false, isHeavy: false, label: { si: 'වලාකුළු සහිතයි', en: 'Partly Cloudy', ta: 'மேகமூட்டம்' } };
  if ([45, 48].includes(code)) return { key: 'fog', icon: 'fog', isRain: false, isHeavy: false, label: { si: 'මීදුම් සහිතයි', en: 'Fog / Mist', ta: 'மூடுபனி' } };
  if ([51, 53, 55, 56, 57].includes(code)) return { key: 'drizzle', icon: 'drizzle', isRain: true, isHeavy: false, label: { si: 'පොද වැසි', en: 'Light Drizzle', ta: 'சிறு தூறல்' } };
  if ([61, 63, 80, 81].includes(code)) return { key: 'rain', icon: 'rain', isRain: true, isHeavy: false, label: { si: 'වැසි සහිතයි', en: 'Moderate Rain', ta: 'மிதமான மழை' } };
  if ([65, 66, 67, 82].includes(code)) return { key: 'heavy_rain', icon: 'heavy-rain', isRain: true, isHeavy: true, label: { si: 'තද වැසි', en: 'Heavy Rain', ta: 'பலத்த மழை' } };
  if ([95, 96, 99].includes(code)) return { key: 'storm', icon: 'storm', isRain: true, isHeavy: true, label: { si: 'ගිගුරුම් සහිත වැසි', en: 'Thunderstorm', ta: 'இடியுடன் மழை' } };
  return { key: 'cloudy', icon: 'cloud', isRain: false, isHeavy: false, label: { si: 'සාමාන්‍ය කාලගුණය', en: 'Variable', ta: 'மாறுபடும்' } };
}

export async function fetchLiveWeather(lat, lng) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max` +
    `&timezone=Asia%2FColombo&forecast_days=7`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const current = data.current || {};
    const codeMeta = describeWeatherCode(current.weather_code ?? 0);
    const precipitation = Number(current.precipitation ?? current.rain ?? 0);
    const isRainingNow = precipitation > 0.05 || codeMeta.isRain;

    // Build next 24 hours slice starting from current hour index
    const times = data.hourly?.time || [];
    const nowTime = new Date().toISOString().slice(0, 13);
    let startIdx = times.findIndex((t) => t.slice(0, 13) >= nowTime);
    if (startIdx < 0) startIdx = 0;

    const hourly = times.slice(startIdx, startIdx + 24).map((t, i) => {
      const idx = startIdx + i;
      return {
        time: t,
        hourLabel: t.slice(11, 16),
        temp: Math.round(data.hourly.temperature_2m?.[idx] ?? 0),
        rainProb: Math.round(data.hourly.precipitation_probability?.[idx] ?? 0),
        rainMm: Number((data.hourly.precipitation?.[idx] ?? 0).toFixed(1)),
        code: data.hourly.weather_code?.[idx] ?? 0,
      };
    });

    const daily = (data.daily?.time || []).map((date, idx) => ({
      date,
      code: data.daily.weather_code?.[idx] ?? 0,
      maxTemp: Math.round(data.daily.temperature_2m_max?.[idx] ?? 0),
      minTemp: Math.round(data.daily.temperature_2m_min?.[idx] ?? 0),
      rainSum: Number((data.daily.precipitation_sum?.[idx] ?? 0).toFixed(1)),
      rainProb: Math.round(data.daily.precipitation_probability_max?.[idx] ?? 0),
    }));

    const parsed = {
      lat,
      lng,
      fetchedAt: new Date().toISOString(),
      current: {
        temp: Math.round(current.temperature_2m ?? 0),
        feelsLike: Math.round(current.apparent_temperature ?? current.temperature_2m ?? 0),
        humidity: Math.round(current.relative_humidity_2m ?? 0),
        windSpeed: Math.round(current.wind_speed_10m ?? 0),
        precipitation: Number(precipitation.toFixed(1)),
        weatherCode: current.weather_code ?? 0,
        isRainingNow,
        isHeavyRain: precipitation >= 4 || codeMeta.isHeavy,
        meta: codeMeta,
      },
      hourly,
      daily,
      isCached: false,
    };

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
    } catch {
      // ignore storage quota errors
    }

    return parsed;
  } catch (err) {
    // Graceful offline cache fallback
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        return { ...JSON.parse(raw), isCached: true };
      }
    } catch {
      // ignore
    }
    throw err;
  }
}

// Open-Meteo Free Air Quality API (US AQI + PM2.5 + Health Advice)
export async function fetchLiveAqi(lat, lng) {
  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
    `&current=us_aqi,pm2_5,pm10&timezone=Asia%2FColombo`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`AQI HTTP ${res.status}`);
    const data = await res.json();
    const cur = data.current || {};
    const aqi = Math.round(cur.us_aqi ?? 35);
    const level =
      aqi <= 50 ? 'good' : aqi <= 100 ? 'moderate' : aqi <= 150 ? 'sensitive' : 'unhealthy';
    return {
      aqi,
      pm25: Number((cur.pm2_5 ?? 8).toFixed(1)),
      pm10: Number((cur.pm10 ?? 14).toFixed(1)),
      level,
    };
  } catch {
    return null;
  }
}
