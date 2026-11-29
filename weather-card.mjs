const WEATHER_ICONS = {
  location: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  thermometer: '<path d="M14 14.5V5a3 3 0 0 0-6 0v9.5a5 5 0 1 0 6 0Z"/><path d="M11 11v7"/>',
  droplet: '<path d="M12 3s-6.5 7.2-6.5 11.5a6.5 6.5 0 0 0 13 0C18.5 10.2 12 3 12 3Z"/><path d="M9 15.5a3 3 0 0 0 3 3"/>',
  wind: '<path d="M3 8h12a3 3 0 1 0-3-3"/><path d="M2 12h17a3 3 0 1 1-3 3"/><path d="M4 16h7"/>',
  gust: '<path d="M3 7h10a3 3 0 1 0-3-3"/><path d="M2 12h16a3 3 0 1 1-3 3"/><path d="M5 17h5"/>',
  rain: '<path d="M7 16.5a4.5 4.5 0 0 1-.2-9A6 6 0 0 1 18 9a3.8 3.8 0 0 1-.2 7.5Z"/><path d="m8 19-1 2m6-2-1 2m6-2-1 2"/>',
  cloud: '<path d="M7 18h10a4.5 4.5 0 0 0 .2-9A6 6 0 0 0 6 10a4 4 0 0 0 1 8Z"/>',
  fog: '<path d="M7 15h10a4 4 0 0 0 .2-8A5.5 5.5 0 0 0 6 8.5 3.5 3.5 0 0 0 7 15Z"/><path d="M4 18h11m-8 3h12"/>',
  snow: '<path d="M12 3v18m-7-14 14 10M19 7 5 17"/><path d="m9 6 3-3 3 3m-6 12 3 3 3-3"/>',
  thunder: '<path d="M7 15h10a4.5 4.5 0 0 0 .2-9A6 6 0 0 0 6 7a4 4 0 0 0 1 8Z"/><path d="m13 14-3 5h3l-1 3 4-6h-3l1-2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>'
};

function escapeWeatherHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function weatherIcon(name, className = "") {
  const path = WEATHER_ICONS[name] || WEATHER_ICONS.cloud;
  return '<svg class="weather-icon weather-icon--' + name + ' ' + className + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + path + '</svg>';
}

function cleanWeatherText(value) {
  return String(value ?? "").trim().replace(/[.。]\s*$/, "");
}

function parseWeatherForecast(line) {
  const match = line.match(/^([^:]{2,40}):\s*(.+)$/);
  if (!match || !match[2].includes("°C")) return null;

  const value = match[2];
  const temperatures = value.match(/(-?\d+(?:[.,]\d+)?)\s*°C\s*\/\s*(-?\d+(?:[.,]\d+)?)\s*°C/i);
  const rainChance = value.match(/yağış olasılığı\s*%?\s*(\d+(?:[.,]\d+)?)/i);
  const condition = cleanWeatherText(
    value
      .replace(temperatures?.[0] || "", " ")
      .replace(rainChance?.[0] || "", " ")
      .replace(/[·•]/g, " ")
      .replace(/\s+/g, " ")
  );

  return {
    label: cleanWeatherText(match[1]),
    minimum: temperatures?.[1] || "",
    maximum: temperatures?.[2] || "",
    rainChance: rainChance?.[1] || "",
    condition
  };
}

export function parseWeatherReply(content) {
  if (typeof content !== "string" ||
      !/(?:WeatherAPI\\.com|Open-Meteo)/.test(content) ||
      !content.includes("Son ölçüm güncellemesi:")) {
    return null;
  }

  const lines = content.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const placeLine = lines.find(line => line.startsWith("🌦️ "));
  if (!placeLine) return null;

  const result = {
    location: placeLine.replace(/^🌦️\s*/, ""),
    updated: "",
    temperature: "",
    condition: "",
    metrics: [],
    forecast: [],
    note: "",
    provider: content.includes("Kaynak: Open-Meteo") ? "Open-Meteo" : "WeatherAPI.com"
  };

  const metricDefinitions = [
    { prefix: "Rüzgâr hamlesi", label: "Ani rüzgâr", icon: "gust" },
    { prefix: "Hissedilen", label: "Hissedilen", icon: "thermometer" },
    { prefix: "Anlık yağış", label: "Yağış", icon: "rain" },
    { prefix: "UV indeksi", label: "UV indeksi", icon: "sun" },
    { prefix: "Rüzgâr", label: "Rüzgâr", icon: "wind" },
    { prefix: "Nem", label: "Nem", icon: "droplet" }
  ];

  for (const line of lines) {
    if (line.startsWith("Son ölçüm güncellemesi:")) {
      result.updated = cleanWeatherText(
        line.slice("Son ölçüm güncellemesi:".length)
          .replace(/\s*\(konumun yerel saati\)\s*/i, " · yerel saat")
      );
      continue;
    }

    const current = line.match(/^Şu an:\s*(-?\d+(?:[.,]\d+)?)\s*°C(?:,\s*(.+?))?\.?$/i);
    if (current) {
      result.temperature = current[1];
      result.condition = cleanWeatherText(current[2] || "");
      continue;
    }

    const metric = metricDefinitions.find(item => line.toLocaleLowerCase("tr-TR").startsWith(item.prefix.toLocaleLowerCase("tr-TR") + ":"));
    if (metric) {
      result.metrics.push({
        label: metric.label,
        icon: metric.icon,
        value: cleanWeatherText(line.slice(metric.prefix.length + 1))
      });
      continue;
    }

    if (line.startsWith("Konum doğruluğu:")) {
      result.locationAccuracy = cleanWeatherText(line.slice("Konum doğruluğu:".length));
      continue;
    }

    if (line.startsWith("Bilgi notu:")) {
      result.note = cleanWeatherText(line.slice("Bilgi notu:".length));
      continue;
    }

    const forecast = parseWeatherForecast(line);
    if (forecast) result.forecast.push(forecast);
  }

  if (!result.location || !result.temperature || !result.condition) return null;
  return result;
}

function weatherConditionIcon(condition) {
  const normalized = condition.toLocaleLowerCase("tr-TR");
  if (/gök gürültüsü|şimşek|fırtına|thunder/.test(normalized)) return "thunder";
  if (/kar|buz|dolu|tipi|snow|sleet/.test(normalized)) return "snow";
  if (/yağmur|yağış|sağanak|çiseleme|rain|drizzle/.test(normalized)) return "rain";
  if (/sis|pus|duman|fog|mist/.test(normalized)) return "fog";
  if (/bulut|kapalı|overcast|cloud/.test(normalized)) return "cloud";
  return "sun";
}

export function renderWeatherCard(content) {
  const weather = parseWeatherReply(content);
  if (!weather) return null;

  const metrics = weather.metrics.map(metric =>
    '<div class="weather-metric">' +
      '<span class="weather-metric-icon weather-metric-icon--' + metric.icon + '">' + weatherIcon(metric.icon) + '</span>' +
      '<span class="weather-metric-copy"><span class="weather-metric-label">' + escapeWeatherHtml(metric.label) + '</span>' +
      '<strong class="weather-metric-value">' + escapeWeatherHtml(metric.value) + '</strong></span>' +
    '</div>'
  ).join("");

  const forecasts = weather.forecast.map(day => {
    const temperatures = day.minimum && day.maximum
      ? '<div class="weather-forecast-temperatures"><span><small>En düşük</small><strong>' + escapeWeatherHtml(day.minimum) + '°</strong></span>' +
        '<span><small>En yüksek</small><strong>' + escapeWeatherHtml(day.maximum) + '°</strong></span></div>'
      : "";
    const rain = day.rainChance
      ? '<span class="weather-forecast-rain">' + weatherIcon("rain") + '<span>Yağış %' + escapeWeatherHtml(day.rainChance) + '</span></span>'
      : "";
    const condition = day.condition
      ? '<span class="weather-forecast-condition"><span class="weather-forecast-condition-icon">' + weatherIcon(weatherConditionIcon(day.condition)) + '</span>' + escapeWeatherHtml(day.condition) + '</span>'
      : "";
    return '<div class="weather-forecast-day">' +
      '<div class="weather-forecast-day-label">' + weatherIcon("calendar") + '<strong>' + escapeWeatherHtml(day.label) + '</strong></div>' +
      temperatures + rain + condition +
    '</div>';
  }).join("");

  const update = weather.updated
    ? '<div class="weather-updated">' + weatherIcon("clock") + '<span>Son ölçüm · ' + escapeWeatherHtml(weather.updated) + '</span></div>'
    : "";
  const forecastSection = forecasts
    ? '<section class="weather-forecast-section" aria-label="Hava tahmini"><h4>Günlük tahmin</h4><div class="weather-forecast-grid">' + forecasts + '</div></section>'
    : "";
  const accuracyNote = weather.locationAccuracy
    ? '<p class="weather-location-accuracy">' + escapeWeatherHtml(weather.locationAccuracy) + '</p>'
    : "";
  const note = weather.note
    ? '<p class="weather-card-note">' + escapeWeatherHtml(weather.note) + '</p>'
    : "";

  return '<section class="weather-card" aria-label="Hava durumu özeti">' +
    '<header class="weather-card-header">' +
      '<div class="weather-place">' + weatherIcon("location") +
        '<div><span class="weather-card-eyebrow">HAVA DURUMU</span><h3>' + escapeWeatherHtml(weather.location) + '</h3></div>' +
      '</div>' +
      '<span class="weather-live-pill ' + (weather.locationAccuracy ? 'weather-live-pill--approximate' : '') + '"><span></span>' + (weather.locationAccuracy ? 'YAKLAŞIK KONUM' : 'GÜNCEL VERİ') + '</span>' +
    '</header>' +
    update +
    '<div class="weather-current">' +
      '<div class="weather-current-summary">' +
        '<div class="weather-current-temperature">' + escapeWeatherHtml(weather.temperature) + '<span>°C</span></div>' +
        '<div class="weather-current-condition">' + weatherIcon(weatherConditionIcon(weather.condition), "weather-current-icon") +
          '<div><strong>' + escapeWeatherHtml(weather.condition) + '</strong><span>Şu anki hava durumu</span></div>' +
        '</div>' +
      '</div>' +
      (metrics ? '<div class="weather-metric-grid">' + metrics + '</div>' : '') +
    '</div>' +
    forecastSection +
    '<footer class="weather-card-footer">' +
      (weather.provider === "Open-Meteo"
        ? '<a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo · Veri kaynağı</a>'
        : '<a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer">WeatherAPI.com · Veri kaynağı</a>') +
      accuracyNote +
      note +
    '</footer>' +
  '</section>';
}
