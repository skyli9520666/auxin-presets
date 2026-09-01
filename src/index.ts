// Auxin Presets — 零依赖 Worker
// API:
//   GET  /api/presets                 目录列表
//   GET  /api/presets/:slug           预设详情
//   GET  /api/download/:slug?file=    下载（302 到静态文件；v2 换 R2）
//   POST /api/analyze                 接收客户端算好的音频特征 → 规则引擎推荐预设（壳子 v0）
//   GET  /terms /privacy              政策页（内联 HTML，服务端直出，不依赖 JS）
// 其余路径 → ASSETS 静态资源 + SPA fallback
import { TERMS_HTML, PRIVACY_HTML } from "./policies";
import { PRICING_HTML } from "./pricing";
import { verifyWaffoSignature } from "./waffo";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  // Waffo webhook（公钥非机密，放 vars）
  WAFFO_MODE?: string; // "test" | "live"
  WAFFO_TEST_PUBLIC_KEY?: string;
  WAFFO_LIVE_PUBLIC_KEY?: string;
}

interface ProductRow {
  slug: string;
  name: string;
  category: string;
  plugin_family: string;
  chain_type: string;
  tags: string;
  description: string;
  spec_json: string;
  files_json: string;
  install_md: string;
  price_cents: number;
  is_free: number;
  downloads: number;
}

const CATEGORY_LABEL: Record<string, string> = {
  vocal: "人声",
  instrument: "乐器",
  mixbus: "母带",
  color: "音色",
};
const CHAIN_LABEL: Record<string, string> = { tracking: "录音监听", mixing: "混音" };

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
  });
}

function policyPage(html: string): Response {
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", ...CORS_HEADERS },
  });
}

function parseJson(s: string, fallback: unknown): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return fallback;
  }
}

function toCard(row: ProductRow) {
  return {
    slug: row.slug,
    name: row.name,
    category: row.category,
    category_label: CATEGORY_LABEL[row.category] ?? row.category,
    plugin_family: row.plugin_family,
    chain_type: row.chain_type,
    chain_label: CHAIN_LABEL[row.chain_type] ?? row.chain_type,
    tags: parseJson(row.tags, []),
    description: row.description,
    downloads: row.downloads,
  };
}

async function handleList(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT slug, name, category, plugin_family, chain_type, tags, description, downloads
     FROM products ORDER BY created_at`
  ).all<ProductRow>();
  return json({ products: results.map(toCard) });
}

async function handleDetail(env: Env, slug: string): Promise<Response> {
  const row = await env.DB.prepare("SELECT * FROM products WHERE slug = ?")
    .bind(slug)
    .first<ProductRow>();
  if (!row) return json({ error: "not found" }, 404);
  return json({
    ...toCard(row),
    spec: parseJson(row.spec_json, {}),
    files: parseJson(row.files_json, []),
    install_md: row.install_md,
  });
}

async function handleDownload(env: Env, request: Request, slug: string): Promise<Response> {
  const row = await env.DB.prepare("SELECT files_json FROM products WHERE slug = ?")
    .bind(slug)
    .first<ProductRow>();
  if (!row) return json({ error: "not found" }, 404);
  const files = parseJson(row.files_json, []) as { name: string; path: string }[];
  if (!files.length) return json({ error: "no files" }, 404);

  const want = new URL(request.url).searchParams.get("file");
  const target = files.find((f) => f.name === want) ?? files[0];

  await env.DB.prepare("UPDATE products SET downloads = downloads + 1 WHERE slug = ?").bind(slug).run();
  const abs = new URL(`/${target.path}`, request.url);
  return Response.redirect(abs.toString(), 302);
}

// ---------- /api/analyze：壳子 v0 规则引擎 ----------
// 客户端（浏览器 Web Audio）算好真实特征后发来，这里做预设匹配。
// 后续换成真正的多模态 AI 分析管线时，只改这个函数。
interface AudioFeatures {
  duration: number;
  rms: number;       // 0..1 平均响度
  peak: number;      // 0..1 峰值
  zcr: number;       // 过零率 0..0.5
  centroid: number;  // 频谱质心 Hz
  lowBand: number;   // 20-200Hz 归一化能量
  midBand: number;   // 200-4k
  highBand: number;  // 4k-20k
}

// 各预设的特征画像（目标向量）
const PROFILES: Record<string, { low: number; mid: number; high: number; centroid: number; zcr: number; rms: number }> = {
  "sm58-rap-tracking": { low: 0.18, mid: 0.52, high: 0.30, centroid: 3200, zcr: 0.12, rms: 0.22 },
  "udg-rap-tracking":  { low: 0.32, mid: 0.42, high: 0.26, centroid: 2700, zcr: 0.09, rms: 0.30 },
  "folk-guitar-loop":  { low: 0.14, mid: 0.50, high: 0.36, centroid: 3600, zcr: 0.10, rms: 0.16 },
  "rap-vocal-mix":     { low: 0.16, mid: 0.40, high: 0.44, centroid: 4600, zcr: 0.13, rms: 0.20 },
  "master-bus-glue":   { low: 0.40, mid: 0.38, high: 0.22, centroid: 2400, zcr: 0.08, rms: 0.46 },
};

function recommend(f: AudioFeatures): { slug: string; confidence: number; alternatives: string[] } {
  const scored = Object.entries(PROFILES).map(([slug, p]) => {
    const dLow = Math.abs(f.lowBand - p.low);
    const dMid = Math.abs(f.midBand - p.mid);
    const dHigh = Math.abs(f.highBand - p.high);
    const dCent = Math.abs(f.centroid - p.centroid) / 20000;
    const dZcr = Math.abs(f.zcr - p.zcr);
    const dRms = Math.abs(f.rms - p.rms);
    const score = 1 - (dLow * 1.2 + dMid + dHigh * 1.2 + dCent * 2 + dZcr * 3 + dRms * 2) / 6;
    return { slug, score: Math.max(0, score) };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const second = scored[1];
  const margin = Math.max(0, top.score - second.score);
  // 差距越大越有把握；0.97 封顶，55 保底
  const confidence = Math.max(55, Math.min(97, Math.round((top.score - 0.15) * 100 + margin * 120)));
  return { slug: top.slug, confidence, alternatives: scored.slice(1, 3).map((s) => s.slug) };
}

function reason(f: AudioFeatures): string {
  const parts: string[] = [];
  if (f.lowBand > 0.42) parts.push("低频能量占比高（低频密度大）");
  if (f.centroid > 4000) parts.push("频谱偏亮（泛音/齿音丰富）");
  if (f.midBand > 0.46) parts.push("中频集中（人声/主奏特征明显）");
  if (f.zcr > 0.11) parts.push("瞬态密集（节奏感强）");
  if (f.rms > 0.4) parts.push("整体电平饱满");
  if (f.rms < 0.18) parts.push("动态柔和、电平偏轻");
  if (!parts.length) parts.push("特征均衡、无突出频段");
  return parts.join("；");
}

function guessSignal(f: AudioFeatures): string {
  if (f.midBand > 0.5 && f.zcr > 0.05 && f.zcr < 0.2) return "人声为主";
  if (f.lowBand > 0.45) return "低频器乐 / 808 为主";
  if (f.highBand > 0.42) return "高频泛音为主";
  return "混合素材";
}

async function handleAnalyze(env: Env, request: Request): Promise<Response> {
  let body: { features?: AudioFeatures };
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad json" }, 400);
  }
  const f = body.features;
  if (!f || typeof f.duration !== "number" || typeof f.rms !== "number") {
    return json({ error: "missing features" }, 400);
  }

  const rec = recommend(f);

  // 拉取推荐/替代的展示信息 + 文件列表（交付用）
  const slugs = [rec.slug, ...rec.alternatives];
  const placeholders = slugs.map(() => "?").join(",");
  const { results } = await env.DB.prepare(
    `SELECT slug, name, category, plugin_family, chain_type, description, files_json
     FROM products WHERE slug IN (${placeholders})`
  )
    .bind(...slugs)
    .all<ProductRow>();

  const bySlug = new Map(results.map((r) => [r.slug, r]));
  const decorate = (slug: string) => {
    const r = bySlug.get(slug);
    if (!r) return null;
    return {
      slug: r.slug,
      name: r.name,
      category_label: CATEGORY_LABEL[r.category] ?? r.category,
      plugin_family: r.plugin_family,
      chain_label: CHAIN_LABEL[r.chain_type] ?? r.chain_type,
      description: r.description,
      files: parseJson(r.files_json, []),
    };
  };

  const top = decorate(rec.slug);
  if (!top) return json({ error: "no preset matched" }, 404);

  return json({
    signal_guess: guessSignal(f),
    reason: reason(f),
    recommendation: { ...top, confidence: rec.confidence },
    alternatives: rec.alternatives.map(decorate).filter(Boolean),
  });
}

// ---------- Waffo webhook：验签 + 事件落库 ----------
async function handleWaffoWebhook(env: Env, request: Request): Promise<Response> {
  const rawBody = await request.text();
  const sig = request.headers.get("x-waffo-signature") || "";
  const mode = env.WAFFO_MODE || "test";
  const key = mode === "live" ? env.WAFFO_LIVE_PUBLIC_KEY : env.WAFFO_TEST_PUBLIC_KEY;

  if (!key) return json({ error: "public key not configured" }, 500);
  const ok = await verifyWaffoSignature(rawBody, sig, key);
  if (!ok) {
    console.error("waffo verify failed, sig:", sig.slice(0, 80));
    return json({ error: "invalid signature" }, 401);
  }

  let event: Record<string, unknown> = {};
  try {
    event = JSON.parse(rawBody);
  } catch {
    // 原始 body 未必是 JSON，忽略
  }
  // Waffo 事件字段是 eventType（不是 type），兼容两种
  const evType = String(event.eventType ?? event.type ?? "unknown");
  const evId = String(event.id ?? event.eventId ?? "");
  try {
    await env.DB.prepare("INSERT INTO webhook_events (id, type, mode, payload) VALUES (?,?,?,?)")
      .bind(evId, evType, mode, rawBody)
      .run();
  } catch (e) {
    console.error("persist webhook event FAILED:", e instanceof Error ? e.message : String(e));
  }
  return json({ received: true, event: evType }, 200);

  // 立即 200，业务处理异步/后续批次
  return json({ received: true, event: event.type ?? "unknown" }, 200);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // OPTIONS 预检
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      if (path === "/api/presets" && request.method === "GET") return await handleList(env);
      if (path === "/api/analyze" && request.method === "POST") return await handleAnalyze(env, request);
      if (path === "/api/webhook/waffo") {
        // POST = 真投递；GET/HEAD 显式返回 200，避免掉进 ASSETS 的 307 重定向让 Waffo 校验报「URL 重定向」
        if (request.method === "POST") return await handleWaffoWebhook(env, request);
        return json({ endpoint: "waffo webhook", status: "active", method: "POST" }, 200);
      }
      const detail = path.match(/^\/api\/presets\/([^/]+)$/);
      if (detail) return await handleDetail(env, decodeURIComponent(detail[1]));
      const dl = path.match(/^\/api\/download\/([^/]+)$/);
      if (dl) return await handleDownload(env, request, decodeURIComponent(dl[1]));

      // 政策页：内联 HTML 直接返回（服务端渲染，审核爬虫不跑 JS 也看得到）。
      // 不用 ASSETS.fetch 按不同路径取文件——绝对 URL 会触发重定向重新进 Worker 造成循环。
      if (path === "/terms" || path === "/terms.html") return policyPage(TERMS_HTML);
      if (path === "/privacy" || path === "/privacy.html") return policyPage(PRIVACY_HTML);
      if (path === "/pricing" || path === "/pricing.html") return policyPage(PRICING_HTML);

      // 静态资源优先；不存在的路径回退到 SPA 首页
      const asset = await env.ASSETS.fetch(request);
      if (asset.status === 404) {
        return env.ASSETS.fetch(new Request(`${url.origin}/index.html`, request));
      }
      return asset;
    } catch (err) {
      return json({ error: String(err) }, 500);
    }
  },
};
