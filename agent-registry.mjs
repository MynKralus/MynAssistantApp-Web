/** Public, non-secret metadata for the selected MynAssistant agents. */
export const MAIN_BRAIN = Object.freeze({
  id: "cloudflare",
  name: "Cloudflare Workers AI",
  vendor: "Cloudflare",
  role: "Ana beyin",
  description: "Sohbeti yönetir, isteği anlar ve uzman ajanların sonuçlarını birleştirir.",
  requiredServerEnvironment: Object.freeze([
    "AI_API_URL",
    "AI_API_KEY",
    "AI_MODEL"
  ])
});

export const AGENT_DIRECTORY = Object.freeze([
  Object.freeze({ id: "weather", name: "Weather Agent", category: "Hava durumu", provider: "WeatherAPI", description: "Anlık hava, yağış, sıcaklık ve tahmin." }),
  Object.freeze({ id: "gmail", name: "Gmail Agent", category: "E-posta", provider: "Gmail API", description: "Kullanıcı izniyle salt-okunur e-posta arama ve başlık/snippet bilgisi okuma." }),
  Object.freeze({ id: "calendar", name: "Calendar Agent", category: "Takvim", provider: "Google Calendar API", description: "Takvim etkinlikleri, planlama ve hatırlatmalar." }),
  Object.freeze({ id: "drive", name: "Drive Agent", category: "Dosyalar", provider: "Google Drive API", description: "İzin verilen Drive dosyalarını arama ve yönetme." }),
  Object.freeze({ id: "search", name: "Search Agent", category: "Araştırma", provider: "Tavily (önerilen)", description: "İnternet araştırması ve kaynaklı sonuçlar." }),
  Object.freeze({ id: "maps", name: "Maps Agent", category: "Harita", provider: "Google Maps Platform", description: "Yer arama, mesafe ve rota." }),
  Object.freeze({ id: "finance", name: "Finance Agent", category: "Finans", provider: "Finansal veri sağlayıcısı (seçilecek)", description: "Döviz ve finansal veri sorguları." }),
  Object.freeze({ id: "news", name: "News Agent", category: "Haber", provider: "Haber arama API'si (seçilecek)", description: "Güncel haberleri bulma ve özetleme." }),
  Object.freeze({ id: "sports", name: "Sports Agent", category: "Spor", provider: "Spor veri API'si (seçilecek)", description: "Canlı skor, fikstür ve maç sonuçları." }),
  Object.freeze({ id: "windows", name: "Windows Agent", category: "Bilgisayar", provider: "Mevcut MynAssistant Windows Agent", description: "Mevcut Firebase cihaz sahipliği ve komut akışı." }),
  Object.freeze({ id: "android", name: "Android Agent", category: "Telefon", provider: "Mevcut Android bağlantısı", description: "Mevcut Firebase UID ve cihaz komut akışı." })
]);

export function getAgentById(id) {
  return AGENT_DIRECTORY.find(agent => agent.id === id) || null;
}
