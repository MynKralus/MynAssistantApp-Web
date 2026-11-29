export const REGION_PREFERENCES = Object.freeze([
  { value: "TR", label: "Türkiye" },
  { value: "EU", label: "Avrupa" },
  { value: "AS", label: "Asya" },
  { value: "NA", label: "Kuzey Amerika" },
  { value: "SA", label: "Güney Amerika" },
  { value: "AF", label: "Afrika" },
  { value: "OC", label: "Okyanusya" },
  { value: "GLOBAL", label: "Dünya geneli" }
]);

const REGION_CODES = new Set(REGION_PREFERENCES.map(item => item.value));

export function getDefaultRegionPreference(language) {
  const locale = String(
    language ?? (typeof navigator !== "undefined" ? navigator.language : "")
  ).trim();
  return /^tr(?:-|$)/i.test(locale) ? "TR" : "GLOBAL";
}

export function normalizeRegionPreference(value, fallback = getDefaultRegionPreference()) {
  const normalized = String(value ?? "").trim().toUpperCase();
  return REGION_CODES.has(normalized) ? normalized : fallback;
}

export function parseWeatherLocationChoices(content) {
  if (typeof content !== "string" || content.length > 8_000) return null;

  const lines = content.split(/\r?\n/);
  const normalized = content.toLocaleLowerCase();
  const isLocationChoiceReply =
    normalized.includes("adı birden fazla yerde bulunuyor") ||
    normalized.includes("hangisini kastediyorsun") ||
    normalized.includes("seçenek numarasını yazabilirsin");
  if (!isLocationChoiceReply) return null;

  const options = [];
  let firstOptionLine = -1;
  let lastOptionLine = -1;

  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].trim().match(/^([1-6])[.)]\s*(.{2,180})$/);
    if (!match) continue;

    const number = Number(match[1]);
    if (options.some(option => option.number === number)) return null;

    firstOptionLine = firstOptionLine < 0 ? index : firstOptionLine;
    lastOptionLine = index;
    options.push({ number, label: match[2].trim() });
  }

  if (options.length < 2) return null;
  options.sort((left, right) => left.number - right.number);

  // Require a continuous, one-based list so arbitrary numbered prose is not
  // accidentally converted into actions.
  if (options.some((option, index) => option.number !== index + 1)) return null;

  return {
    intro: lines.slice(0, firstOptionLine).join("\n").trim(),
    options,
    outro: lines.slice(lastOptionLine + 1).join("\n").trim()
  };
}
