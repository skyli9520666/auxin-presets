// Waffo Pancake webhook 验签（RSA-SHA256）
// 头：X-Waffo-Signature = "t=<unix秒>,v1=<hex签名>"
// 验签输入：`${t}.${rawBody}`，用 Waffo 公钥（spki PEM）RSASSA-PKCS1-v1_5 + SHA-256 验
// 时间戳 5 分钟防重放。rawBody 必须是原始请求体（payload 格式设 Raw）。
const enc = new TextEncoder();

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem
    .replace(/-----BEGIN PUBLIC KEY-----/g, "")
    .replace(/-----END PUBLIC KEY-----/g, "")
    .replace(/\s+/g, "");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

// Waffo 的 v1 是标准 base64（含 + / =），不是 hex
function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function importPublicKey(pem: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "spki",
    pemToArrayBuffer(pem),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
}

export async function verifyWaffoSignature(
  rawBody: string,
  signature: string,
  publicKeyPem: string,
  nowMs = Date.now()
): Promise<boolean> {
  if (!signature || !publicKeyPem) return false;
  let t = "", v1 = "";
  for (const part of signature.split(",")) {
    const p = part.trim();
    if (p.startsWith("t=")) t = p.slice(2);
    else if (p.startsWith("v1=")) v1 = p.slice(3);
  }
  if (!t || !v1) return false;
  const ts = Number(t);
  if (!Number.isFinite(ts)) return false;
  // 重放窗口 5 分钟。注意 Waffo 的 t 是毫秒（实测 1788223478187），但也兼容秒
  const diffMs = ts > 1e11 ? Math.abs(nowMs - ts) : Math.abs(nowMs - ts * 1000);
  if (diffMs > 5 * 60 * 1000) return false;
  try {
    const key = await importPublicKey(publicKeyPem);
    const data = enc.encode(`${t}.${rawBody}`);
    return await crypto.subtle.verify(
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      key,
      base64ToBytes(v1).buffer,
      data
    );
  } catch (e) {
    console.error("waffo verify error", e);
    return false;
  }
}
