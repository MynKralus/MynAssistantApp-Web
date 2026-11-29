/**
 * MynAssistant agent directory.
 *
 * This is descriptive client metadata only. Provider credentials and agent
 * execution belong to the authenticated server, never to this static client.
 */
export const MAIN_BRAIN = Object.freeze({
  id: "claude",
  name: "Claude",
  vendor: "Anthropic",
  role: "Ana beyin",
  description: "Kullanıcı isteğini yorumlar, görevleri uygun uzman ajanlara yönlendirir ve sonuçları birleştirir.",
  status: "backend-required",
  requiredServerEnvironment: Object.freeze([
    "ANTHROPIC_API_KEY",
    "ANTHROPIC_MODEL"
  ])
});

export const AGENT_DIRECTORY = Object.freeze([
  Object.freeze({
    id: "web-research",
    name: "Web Research Agent",
    category: "Araştırma",
    description: "Güncel web araştırması yapar, kaynakları karşılaştırır ve kanıta dayalı sonuç üretir.",
    surface: "Backend entegrasyonu gerekli",
    status: "backend-required",
    statusLabel: "Backend bekleniyor"
  }),
  Object.freeze({
    id: "image-generation",
    name: "Image Generation Agent",
    category: "Görsel",
    description: "Görsel, çizim, illüstrasyon ve tasarım üretimi. Mevcut görsel üretim akışı korunur.",
    surface: "Mevcut görsel üretim akışı",
    status: "existing-feature",
    statusLabel: "Mevcut özellik"
  }),
  Object.freeze({
    id: "weather",
    name: "Weather Agent",
    category: "Bilgi",
    description: "Hava durumu yanıtlarını, tahminleri ve mevcut hava kartlarını yönetir.",
    surface: "Mevcut sohbet backend'i ve hava durumu kartları",
    status: "existing-feature",
    statusLabel: "Mevcut özellik"
  }),
  Object.freeze({
    id: "location",
    name: "Location Agent",
    category: "Konum",
    description: "Bölge tercihini ve hava durumu için konum bağlamını yönetir; belirsiz yer adlarında seçim kullanıcıya bırakılır.",
    surface: "Mevcut konum tercihleri ve sohbet akışı",
    status: "existing-feature",
    statusLabel: "Mevcut özellik"
  }),
  Object.freeze({
    id: "coding",
    name: "Coding Agent",
    category: "Yazılım",
    description: "Kod analizi, hata ayıklama, test planlama ve güvenli değişiklik önerileri. Claude ana beyinini kullanacak.",
    surface: "Claude backend skill entegrasyonu gerekli",
    status: "backend-required",
    statusLabel: "Backend bekleniyor"
  }),
  Object.freeze({
    id: "android-device",
    name: "Android Agent",
    category: "Cihaz",
    description: "Kullanıcının yetkilendirilmiş Android cihazlarına mevcut Firebase komut kuyruğu üzerinden görev gönderir.",
    surface: "Mevcut Firebase cihaz protokolü",
    status: "existing-protocol",
    statusLabel: "Mevcut protokol"
  }),
  Object.freeze({
    id: "windows-device",
    name: "Windows Agent",
    category: "Cihaz",
    description: "Windows bilgisayarına mevcut Firebase Agent protokolü üzerinden izin verilen komutları gönderir.",
    surface: "Mevcut Windows Agent protokolü",
    status: "existing-protocol",
    statusLabel: "Mevcut protokol"
  }),
  Object.freeze({
    id: "pc-files",
    name: "PC Files Agent",
    category: "Dosyalar",
    description: "Windows Agent'ın izin verdiği klasörlerde dosya listeleme ve sınırlandırılmış dosya transferi yapar.",
    surface: "Mevcut Windows Agent dosya komutları",
    status: "existing-protocol",
    statusLabel: "Mevcut protokol"
  }),
  Object.freeze({
    id: "voice",
    name: "Voice Agent",
    category: "Ses",
    description: "Kullanıcı başlattığında tarayıcının Web Speech API desteğiyle sesli giriş alır.",
    surface: "Tarayıcı Web Speech API",
    status: "existing-feature",
    statusLabel: "Mevcut özellik"
  })
]);

export function getAgentById(id) {
  return AGENT_DIRECTORY.find(agent => agent.id === id) || null;
}

export function getAgentStatusCounts() {
  return AGENT_DIRECTORY.reduce((counts, agent) => {
    counts[agent.status] = (counts[agent.status] || 0) + 1;
    return counts;
  }, {});
}
