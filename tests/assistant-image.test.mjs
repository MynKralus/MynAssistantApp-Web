import test from "node:test";
import assert from "node:assert/strict";
import {
  isImageActionMessage,
  isExplicitImageRequest,
  shouldShowImageGenerationWait,
  isSafeGeneratedImageUrl,
  getGeneratedImageDownloadUrl,
  getLegacyImageRecoveryPrompt
} from "../assistant-image.mjs";

test("detects direct Turkish and English image creation requests", () => {
  assert.equal(isExplicitImageRequest("Bana bir anime görseli oluştur."), true);
  assert.equal(isExplicitImageRequest("High School DxD için bir illustration generate"), true);
  assert.equal(isExplicitImageRequest("Draw a blue phoenix image."), true);
  assert.equal(isExplicitImageRequest("tower of god baam i çiz"), true);
  assert.equal(isExplicitImageRequest("Baam'i çiz"), true);
  assert.equal(isExplicitImageRequest("Anime karakteri çiz"), true);
  assert.equal(isExplicitImageRequest("Rias Gremory'yi çizsene"), true);
  assert.equal(isExplicitImageRequest("Draw Baam from Tower of God"), true);
  assert.equal(isExplicitImageRequest("Lütfen şunu çiz"), false);
  assert.equal(isExplicitImageRequest("Hava durumu nasıl?"), false);
  assert.equal(shouldShowImageGenerationWait("tower of god baam i çiz"), true);
});

test("recognizes saved legacy image actions without showing their raw JSON", () => {
  assert.equal(
    isImageActionMessage('{"action":"dalle.text2im","action_input":"..."}'),
    true
  );
  assert.equal(isImageActionMessage("Merhaba, görsel hakkında soru sorabilirsin."), false);
});

test("shows an image-specific wait message for a short follow-up to a pending image action", () => {
  const history = [
    { role: "user", content: "High School DxD tarzında anime görseli hazırla." },
    { role: "assistant", content: '{"action":"dalle.text2im","action_input":"..."}' }
  ];
  assert.equal(shouldShowImageGenerationWait("hazırla", history), true);
});

test("resumes a new named-character draw request after a previous image result", () => {
  const history = [
    {role:"user",content:"High School DxD tarzında kızıl saçlı anime görseli oluştur."},
    {role:"assistant",content:"Görselini hazırladım. İstek: High School DxD tarzında kızıl saçlı anime görseli oluştur.",imageUrl:"https://res.cloudinary.com/myncloud/image/upload/v1/previous.jpg"},
    {role:"user",content:"tower of god baam i çiz"}
  ];
  assert.equal(shouldShowImageGenerationWait("hazırla", history), true);
});

test("recognizes the actual older assistant image-progress wording as a pending image request", () => {
  const history = [
    {role:"user",content:"High School DxD tarzında kızıl saçlı şeytani kanatlı anime karakteri görseli oluştur."},
    {role:"assistant",content:"Görsel üretim süreci tamamen sistem tarafından otomatik olarak yürütülüyor. Ben gerekli komutu gönderdim ve şu an yapay zeka görseli çiziyor. Süreç tamamlandığında görsel otomatik olarak bu mesajın altında belirecektir."}
  ];
  assert.equal(shouldShowImageGenerationWait("hazırla", history), true);
});

test("does not show image wait for ordinary short follow-ups", () => {
  const history = [
    { role: "user", content: "Bana bir anime görseli oluştur." },
    { role: "assistant", content: "Hangi karakteri istediğini söyle." }
  ];
  assert.equal(shouldShowImageGenerationWait("Rias", history), false);
  assert.equal(shouldShowImageGenerationWait("teşekkürler", history), false);
});

test("accepts HTTPS Cloudinary image URLs only", () => {
  assert.equal(
    isSafeGeneratedImageUrl("https://res.cloudinary.com/myncloud/image/upload/v1/example.jpg"),
    true
  );
  assert.equal(isSafeGeneratedImageUrl("http://res.cloudinary.com/myncloud/image/upload/a.jpg"), false);
  assert.equal(isSafeGeneratedImageUrl("https://example.com/image/upload/a.jpg"), false);
  assert.equal(isSafeGeneratedImageUrl("javascript:alert(1)"), false);
});

test("builds a Cloudinary attachment URL for direct image downloads", () => {
  assert.equal(
    getGeneratedImageDownloadUrl("https://res.cloudinary.com/myncloud/image/upload/v1/mynassistant-images/user/image.jpg"),
    "https://res.cloudinary.com/myncloud/image/upload/fl_attachment/v1/mynassistant-images/user/image.jpg"
  );
  assert.equal(getGeneratedImageDownloadUrl("https://example.com/image/upload/test.jpg"), "");
  assert.equal(getGeneratedImageDownloadUrl("javascript:alert(1)"), "");
});

test("extracts the immediately preceding user prompt for automatic legacy image recovery", () => {
  assert.equal(getLegacyImageRecoveryPrompt([
    {role:"user",content:"Bana bir anime görseli oluştur."},
    {role:"assistant",content:'{"action":"dalle.text2im","action_input":"..."}'}
  ]), "Bana bir anime görseli oluştur.");
  assert.equal(getLegacyImageRecoveryPrompt([
    {role:"user",content:"Merhaba"},
    {role:"assistant",content:'{"action":"dalle.text2im","action_input":"..."}'}
  ]), "");
  assert.equal(getLegacyImageRecoveryPrompt([
    {role:"user",content:"Bana bir anime görseli oluştur."},
    {role:"assistant",content:"Görseli hazırlıyorum."}
  ]), "");
});
