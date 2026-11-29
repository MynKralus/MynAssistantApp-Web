import test from "node:test";
import assert from "node:assert/strict";
import {
  getDefaultRegionPreference,
  normalizeRegionPreference,
  parseWeatherLocationChoices
} from "../location-preferences.mjs";

test("Turkish browser locale defaults to Türkiye-first location ordering", () => {
  assert.equal(getDefaultRegionPreference("tr-TR"), "TR");
  assert.equal(getDefaultRegionPreference("tr"), "TR");
  assert.equal(getDefaultRegionPreference("en-US"), "GLOBAL");
});

test("region preference values are validated and normalized", () => {
  assert.equal(normalizeRegionPreference("eu"), "EU");
  assert.equal(normalizeRegionPreference("NA"), "NA");
  assert.equal(normalizeRegionPreference("invalid", "TR"), "TR");
});

test("parses ambiguous weather locations into selectable choices", () => {
  const reply = [
    "“Tuzla” adı birden fazla yerde bulunuyor. Hangisini kastediyorsun?",
    "1. Tuzla, İstanbul (ilçe), Türkiye",
    "2. Tuzla, Tuzla Canton, Bosnia and Herzegovina",
    "3. Tuzla, Famagusta, Cyprus",
    "Seçenek numarasını yazabilirsin."
  ].join("\n");

  const parsed = parseWeatherLocationChoices(reply);
  assert.ok(parsed);
  assert.equal(parsed.intro, "“Tuzla” adı birden fazla yerde bulunuyor. Hangisini kastediyorsun?");
  assert.deepEqual(parsed.options.map(option => option.number), [1, 2, 3]);
  assert.equal(parsed.options[0].label, "Tuzla, İstanbul (ilçe), Türkiye");
  assert.equal(parsed.outro, "Seçenek numarasını yazabilirsin.");
});

test("does not turn ordinary numbered assistant prose into location buttons", () => {
  assert.equal(
    parseWeatherLocationChoices("1. İlk adım\n2. İkinci adım"),
    null
  );
});

test("rejects malformed or incomplete location option lists", () => {
  assert.equal(
    parseWeatherLocationChoices("Bu isim birden fazla yerde bulunuyor.\n1. İstanbul, Türkiye"),
    null
  );
  assert.equal(
    parseWeatherLocationChoices("Birden fazla yerde bulunuyor.\n1. İstanbul\n3. Ankara"),
    null
  );
});
