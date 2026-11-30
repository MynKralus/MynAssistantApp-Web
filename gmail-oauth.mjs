export const GMAIL_READ_ONLY_SCOPE = "https://www.googleapis.com/auth/gmail.readonly";

export function isGmailOAuthServerReady(agent) {
  return !!agent &&
    agent.id === "gmail" &&
    agent.state === "oauth-configured" &&
    agent.configured === true;
}

export function validateGmailAuthorizationResponse(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
      typeof payload.authorizationUrl !== "string" ||
      payload.authorizationUrl.length > 8_000) {
    throw new Error("Google bağlantı adresi sunucudan geçerli biçimde alınamadı.");
  }

  let authorizationUrl;
  try {
    authorizationUrl = new URL(payload.authorizationUrl);
  } catch {
    throw new Error("Google bağlantı adresi geçerli bir URL değil.");
  }

  if (authorizationUrl.protocol !== "https:" ||
      authorizationUrl.origin !== "https://accounts.google.com" ||
      authorizationUrl.pathname !== "/o/oauth2/v2/auth" ||
      authorizationUrl.username ||
      authorizationUrl.password ||
      authorizationUrl.hash) {
    throw new Error("Google bağlantı adresi güvenlik kontrolünden geçemedi.");
  }

  const parameters = authorizationUrl.searchParams;
  const scopes = (parameters.get("scope") || "").split(/\s+/).filter(Boolean);
  const state = parameters.get("state") || "";
  const challenge = parameters.get("code_challenge") || "";

  if (parameters.get("response_type") !== "code" ||
      parameters.get("access_type") !== "offline" ||
      parameters.get("code_challenge_method") !== "S256" ||
      !scopes.includes(GMAIL_READ_ONLY_SCOPE) ||
      state.length < 32 ||
      challenge.length < 40 ||
      !parameters.get("client_id") ||
      !parameters.get("redirect_uri")) {
    throw new Error("Google bağlantı isteği gerekli OAuth güvenlik koşullarını karşılamıyor.");
  }

  return authorizationUrl.href;
}

export function normalizeGmailConnectionStatus(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
      typeof payload.connected !== "boolean") {
    throw new Error("Gmail bağlantı durumu sunucudan beklenen biçimde gelmedi.");
  }

  if (!payload.connected) {
    return Object.freeze({
      connected: false,
      emailAddress: null,
      connectedAt: null
    });
  }

  const emailAddress = typeof payload.emailAddress === "string"
    ? payload.emailAddress.trim()
    : "";
  const connectedAt = typeof payload.connectedAt === "string"
    ? payload.connectedAt.trim()
    : "";

  if (!emailAddress || emailAddress.length > 320 || !emailAddress.includes("@")) {
    throw new Error("Gmail bağlantısı doğrulandı ancak hesap adresi geçerli değil.");
  }

  return Object.freeze({
    connected: true,
    emailAddress,
    connectedAt: connectedAt.length <= 64 ? connectedAt : null
  });
}
