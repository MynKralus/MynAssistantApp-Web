import test from "node:test";
import assert from "node:assert/strict";
import { parseWeatherReply, renderWeatherCard } from "../weather-card.mjs";

const validReply = [
  "🌦️ Istanbul, Turkey",
  "Son ölçüm güncellemesi: 2026-11-28 20:00 (konumun yerel saati).",
  "Şu an: 13.2°C, Dumanlı pus.",
  "Hissedilen: 10.6°C.",
  "Nem: %86.",
  "Rüzgâr: 16.2 km/sa.",
  "Rüzgâr hamlesi: 30 km/sa.",
  "Anlık yağış: 0 mm.",
  "UV indeksi: 0.",
  "Bugün: 11.9°C / 15.5°C · yağış olasılığı %36 · Kapalı.",
  "Yarın: 9°C / 14°C · yağış olasılığı %70 · Hafif yağmur.",
  "Pazartesi 30 Kasım: 8°C / 13°C · yağış olasılığı %15 · Açık.",
  "Konum doğruluğu: IP adresinden yaklaşık şehir düzeyinde konum.",
  "Kaynak: WeatherAPI.com — https://www.weatherapi.com/",
  "Bilgi notu: Güncel koşullar sağlayıcının son ölçüm güncellemesine dayanır."
].join("\n");

test("parses the current WeatherAPI response and its metrics", () => {
  const parsed = parseWeatherReply(validReply);
  assert.ok(parsed);
  assert.equal(parsed.location, "Istanbul, Turkey");
  assert.equal(parsed.temperature, "13.2");
  assert.equal(parsed.condition, "Dumanlı pus");
  assert.equal(parsed.metrics.length, 6);
  assert.equal(parsed.forecast.length, 3);
  assert.equal(parsed.forecast[0].minimum, "11.9");
  assert.equal(parsed.forecast[0].maximum, "15.5");
  assert.equal(parsed.forecast[0].rainChance, "36");
});

const openMeteoReply = [
  "🌦️ Maltepe, İstanbul, Türkiye",
  "Son ölçüm güncellemesi: 2026-11-30T18:00 (konumun yerel saati).",
  "Şu an: 16.2°C, Parçalı bulutlu.",
  "Hissedilen: 15.4°C.",
  "Nem: 68%.",
  "Rüzgâr: 12.4 km/sa.",
  "Rüzgâr hamlesi: 19.4 km/sa.",
  "Anlık yağış: 0 mm.",
  "UV indeksi: 2.1.",
  "Bugün 30 Kasım: 11°C / 18°C · yağış olasılığı %10 · Parçalı bulutlu.",
  "Yarın 1 Aralık: 9°C / 17°C · yağış olasılığı %65 · Hafif yağmur.",
  "Kaynak: Open-Meteo — https://open-meteo.com/",
  "Bilgi notu: Tahminler model verilerine dayanır."
].join("\n");

test("parses Open-Meteo current conditions, metrics and daily forecast", () => {
  const parsed = parseWeatherReply(openMeteoReply);
  assert.ok(parsed);
  assert.equal(parsed.provider, "Open-Meteo");
  assert.equal(parsed.location, "Maltepe, İstanbul, Türkiye");
  assert.equal(parsed.temperature, "16.2");
  assert.equal(parsed.condition, "Parçalı bulutlu");
  assert.equal(parsed.metrics.length, 6);
  assert.equal(parsed.forecast.length, 2);
  assert.equal(parsed.forecast[1].minimum, "9");
  assert.equal(parsed.forecast[1].maximum, "17");
  assert.equal(parsed.forecast[1].rainChance, "65");
});

test("renders Open-Meteo provider attribution rather than WeatherAPI", () => {
  const html = renderWeatherCard(openMeteoReply);
  assert.match(html, /Open-Meteo · Veri kaynağı/);
  assert.match(html, /href="https:\/\/open-meteo\.com\//);
  assert.doesNotMatch(html, /WeatherAPI\.com · Veri kaynağı/);
});

test("leaves ordinary assistant messages in the normal text renderer", () => {
  assert.equal(parseWeatherReply("Merhaba, sana nasıl yardımcı olabilirim?"), null);
  assert.equal(renderWeatherCard("Merhaba, sana nasıl yardımcı olabilirim?"), null);
});

test("renders a visual card with icons, metrics and forecast", () => {
  const html = renderWeatherCard(validReply);
  assert.match(html, /weather-card/);
  assert.match(html, /weather-current-temperature/);
  assert.match(html, /weather-metric-grid/);
  assert.match(html, /weather-forecast-grid/);
  assert.match(html, /aria-label="Hava durumu özeti"/);
  assert.match(html, /WeatherAPI\.com/);
});

test("escapes provider-returned text before inserting it into HTML", () => {
  const unsafeReply = validReply
    .replace("Istanbul, Turkey", "<img src=x onerror=alert(1)>")
    .replace("Dumanlı pus", "<script>alert(1)</script>");
  const html = renderWeatherCard(unsafeReply);
  assert.ok(html);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>|<img src=x/);
});

test("shows the IP fallback as approximate rather than device GPS", () => {
  const parsed = parseWeatherReply(validReply);
  assert.equal(parsed.locationAccuracy, "IP adresinden yaklaşık şehir düzeyinde konum");
  const html = renderWeatherCard(validReply);
  assert.match(html, /YAKLAŞIK KONUM/);
  assert.match(html, /weather-location-accuracy/);
});

test("parses gust speed before wind speed without mixing the labels", () => {
  const parsed = parseWeatherReply(validReply);
  const gust = parsed.metrics.find(metric => metric.label === "Ani rüzgâr");
  const wind = parsed.metrics.find(metric => metric.label === "Rüzgâr");
  assert.equal(gust?.value, "30 km/sa");
  assert.equal(wind?.value, "16.2 km/sa");
});

test("renders colored weather symbols and exactly three ordered forecast cards", () => {
  const html = renderWeatherCard(validReply);
  assert.match(html, /weather-icon--sun/);
  assert.match(html, /weather-icon--rain/);
  assert.match(html, /weather-icon--cloud/);
  assert.equal((html.match(/class="weather-forecast-day"/g) || []).length, 3);
});

test("supports replies where optional metrics and forecast are absent", () => {
  const limitedReply = [
    "🌦️ Istanbul, Turkey",
    "Son ölçüm güncellemesi: 2026-11-28 20:00 (konumun yerel saati).",
    "Şu an: 13.2°C, Dumanlı pus.",
    "Kaynak: WeatherAPI.com — https://www.weatherapi.com/"
  ].join("\n");
  const html = renderWeatherCard(limitedReply);
  assert.ok(html);
  assert.doesNotMatch(html, /weather-metric-grid/);
  assert.doesNotMatch(html, /weather-forecast-grid/);
});
