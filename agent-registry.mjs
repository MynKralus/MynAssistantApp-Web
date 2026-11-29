/**
 * MynAssistant user-selected specialist agents.
 *
 * Public metadata only. Provider credentials, OAuth tokens and provider calls
 * stay on the authenticated Render server.
 */
export const MAIN_BRAIN = Object.freeze({
  id: "claude",
  name: "Claude",
  vendor: "Anthropic",
  role: "Ana beyin",
  description: "İsteği anlar, uzman ajanları yönlendirir ve sonuçları tek yanıtta birleştir.",
  requiredServerEnvironment: Object.freeze([
    "ANTHROPIC_API_KEY",
    "ANTHROPIC_MODEL"
  ])
});

export const AGENT_DIRECTORY = Object.freeze([
  Object.freeze({ id: "weather", name: "Weather Agent", category: "Hava durumu", provider: "Open-Meteo", description: "Anlık hava, yağış, sıcaklık ve günlük tahmin." }),
  Object.freeze({ id: "gmail", name: "Gmail Agent", category: "E-posta", provider: "Gmail API", description: "Kullanıcı izniyle e-posta arama, okuma, taslak oluşturma ve gönderme." }),
  Object.freeze({ id: "calendar", name: "Calendar Agent", category: "Takvim", provider: "Google Calendar API", description: "Takvim etkinliklerini görüntüleme, planlama ve hatırlatmalar." }),
  Object.freeze({ id: "drive", name: "Drive Agent", category: "Dosyalar", provider: "Google Drive API", description: "Yetkilendirilmiş Drive dosyalarını arama, görüntüleme ve yönetme." }),
  Object.freeze({ id: "search", name: "Search Agent", category: "Araştırma", provider: "Tavily / Bing Search", description: "İnternette güncel araştırma, sonuç karşılaştırma ve kaynak gösterme." }),
  Object.freeze({ id: "maps", name: "Maps Agent", category: "Harita", provider: "Google Maps Platform", description: "Yer arama, mesafe, rota ve yolculuk bilgileri." }),
  Object.freeze({ id: "finance", name: "Finance Agent", category: "Finans", provider: "Frankfurter", description: "Döviz kurları ve finansal veriler; yatırım tavsiyesi vermez." }),
  Object.freeze({ id: "news", name: "News Agent", category: "Haber", provider: "NewsAPI", description: "Güncel haberleri bulma, özetleme ve olay tarihlerini ayırma." }),
  Object.freeze({ id: "sports", name: "Sports Agent", category: "Spor", provider: "API-Sports", description: "Canlı skor, maç programı, fikstür ve lig sonuçları." }),
  Object.freeze({ id: "windows", name: "Windows Agent", category: "Bilgisayar", provider: "Mevcut MynAssistant Windows Agent", description: "Mevcut Firebase cihaz sahipliği ve izin verilen Windows komutları." }),
  Object.freeze({ id: "android", name: "Android Agent", category: "Telefon", provider: "Mevcut Android bağlantısı", description: "Mevcut Firebase UID ve Android cihaz komut protokolü." })
]);

export function getAgentById(id) {
  return AGENT_DIRECTORY.find(agent => agent.id === id) || null;
}
