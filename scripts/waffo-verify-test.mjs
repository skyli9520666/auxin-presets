// 本地验证 Waffo RSA-SHA256 验签机制（模拟真实格式：t=毫秒, v1=base64）
// 用法: node scripts/waffo-verify-test.mjs
import { generateKeyPairSync, createSign } from "node:crypto";

const enc = new TextEncoder();

// —— 复刻 src/waffo.ts 的验签逻辑（Web Crypto 版）——
function pemToArrayBuffer(pem) {
  const b64 = pem.replace(/-----BEGIN PUBLIC KEY-----/g, "").replace(/-----END PUBLIC KEY-----/g, "").replace(/\s+/g, "");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
async function importPublicKey(pem) {
  return crypto.subtle.importKey("spki", pemToArrayBuffer(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
}
async function verifyWaffoSignature(rawBody, signature, publicKeyPem, nowMs = Date.now()) {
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
  const diffMs = ts > 1e11 ? Math.abs(nowMs - ts) : Math.abs(nowMs - ts * 1000);
  if (diffMs > 5 * 60 * 1000) return false;
  try {
    const key = await importPublicKey(publicKeyPem);
    const data = enc.encode(`${t}.${rawBody}`);
    return await crypto.subtle.verify({ name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, key, base64ToBytes(v1).buffer, data);
  } catch (e) { console.error("verify error:", e.message); return false; }
}

// —— 模拟 Waffo：生成 keypair + 用「毫秒 t + base64 v1」签名 ——
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const spkiPem = publicKey.export({ type: "spki", format: "pem" });

const rawBody = '{"id":"PAY_test123","eventType":"order.completed","data":{"orderId":"ORD_1"}}';
const t = String(Date.now()); // 毫秒，跟真实 Waffo 一致
const signer = createSign("RSA-SHA256");
signer.update(`${t}.${rawBody}`);
const v1 = signer.sign(privateKey, "base64"); // base64
const sig = `t=${t},v1=${v1}`;

const ok = await verifyWaffoSignature(rawBody, sig, spkiPem);
console.log("valid sig (ms t + b64 v1) ->", ok, ok ? "PASS" : "FAIL");

const tampered = await verifyWaffoSignature(rawBody + "x", sig, spkiPem);
console.log("tampered body            ->", tampered, tampered === false ? "PASS (rejected)" : "FAIL");

const staleMs = await verifyWaffoSignature(rawBody, `t=${Date.now() - 400000},v1=${v1}`, spkiPem);
console.log("stale timestamp          ->", staleMs, staleMs === false ? "PASS (rejected)" : "FAIL");
