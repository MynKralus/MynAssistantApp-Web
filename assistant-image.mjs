const IMAGE_SUBJECT = /(?:^|[^\p{L}\p{N}_])(?:görsel|resim|fotoğraf|çizim|illüstrasyon|illustration|image|picture|artwork|anime|poster|wallpaper|logo)(?=$|[^\p{L}\p{N}_])/iu;
const IMAGE_ACTION = /(?:^|[^\p{L}\p{N}_])(?:oluştur|oluşturur\s+musun|üret|üretebilir\s+misin|çiz|çizer\s+misin|hazırla|hazırlar\s+misin|yap|yapar\s+misin|generate|create|draw|paint|render|make)(?=$|[^\p{L}\p{N}_])/iu;

const DRAWING_ACTION = /(?:^|[^\p{L}\p{N}_])(?:çiz(?:er|elim|in|sene|iver|mek|di|iyor(?:um|sun|lar)?|ecek|ebilir)?|resmet(?:ti|sin|mek|sene)?|draw|draws|drawing|paint|paints|painting|sketch|sketches|illustrate|illustrates|render)(?=$|[^\p{L}\p{N}_])/iu;
const DRAWING_STOP_WORDS = new Set([
  "bana", "lütfen", "hemen", "bir", "şunu", "bunu", "onu", "beni",
  "için", "ile", "mi", "mı", "mu", "mü", "misin", "mısın", "musun", "müsün",
  "de", "da", "ve", "the", "a", "an", "please", "me", "it", "for", "of"
]);
const IMAGE_TOOL_ACTION = /["']action["']\s*:\s*["'](?:dalle\.text2im|image_gen\.text2im|generate_image)["']/i;
const IMAGE_FOLLOW_UP = /^(?:hazırla|hazır|oluştur|üret|çiz|yap|başla|devam et|evet|tamam|go ahead|do it|make it|generate it)[.!\s]*$/i;

export function isImageActionMessage(value) {
  return typeof value === "string" && IMAGE_TOOL_ACTION.test(value);
}

export function isExplicitImageRequest(value) {
  const text = String(value ?? "").trim();
  if (!text || text.length > 4_000) return false;
  if (IMAGE_SUBJECT.test(text) && IMAGE_ACTION.test(text)) return true;
  if (!DRAWING_ACTION.test(text)) return false;

  const subjectText = text.replace(DRAWING_ACTION, " ");
  return (subjectText.match(/[\p{L}\p{N}]{2,}/gu) || [])
    .some(word => !DRAWING_STOP_WORDS.has(word.toLocaleLowerCase("tr")));
}

export function shouldShowImageGenerationWait(value, history = []) {
  const text = String(value ?? "").trim();
  if (isExplicitImageRequest(text)) return true;

  const recent = Array.isArray(history) ? history.slice(-8) : [];
  const hasPendingImageAction = recent.some(message =>
    message?.role === "assistant" &&
    typeof message.content === "string" &&
    IMAGE_TOOL_ACTION.test(message.content)
  );

  const lastUserRequest = [...recent].reverse().find(message =>
    message?.role === "user" &&
    typeof message.content === "string" &&
    isExplicitImageRequest(message.content)
  );
  const hasGenerationAcknowledgement = recent.some(message =>
    message?.role === "assistant" &&
    typeof message.content === "string" &&
    /görsel|resim|image/i.test(message.content) &&
    /üret\w*|oluştur\w*|hazırlan\w*|çiz\w*|işlen\w*|komut.{0,30}gönder|arka\s+planda/i.test(message.content)
  );
  const hasPreviousImagePrompt = (Array.isArray(history) ? history.slice(-20) : []).some(message =>
    message?.role === "user" &&
    typeof message.content === "string" &&
    isExplicitImageRequest(message.content)
  );
  return Boolean(
    IMAGE_FOLLOW_UP.test(text) &&
    hasPreviousImagePrompt &&
    (lastUserRequest || hasPendingImageAction || hasGenerationAcknowledgement)
  );
}

export function isSafeGeneratedImageUrl(value) {
  if (typeof value !== "string" || value.length > 2_048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      !url.username &&
      !url.password &&
      url.pathname.includes("/image/upload/");
  } catch {
    return false;
  }
}

export function getLegacyImageRecoveryPrompt(messages) {
  if (!Array.isArray(messages) || messages.length < 2) return "";
  const action = messages[messages.length - 1];
  const request = messages[messages.length - 2];
  if (action?.role !== "assistant" || !isImageActionMessage(action.content)) return "";
  if (request?.role !== "user" || !isExplicitImageRequest(request.content)) return "";
  return request.content.trim();
}

export function getGeneratedImageDownloadUrl(value) {
  if (!isSafeGeneratedImageUrl(value)) return "";
  try {
    const url = new URL(value);
    const deliveryPath = "/image/upload/";
    if (!url.pathname.includes(deliveryPath)) return "";
    url.pathname = url.pathname.replace(deliveryPath, deliveryPath + "fl_attachment/");
    return url.toString();
  } catch {
    return "";
  }
}
