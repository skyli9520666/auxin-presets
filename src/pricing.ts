// 定价页（服务端内联，审核爬虫不跑 JS 也能看到定价信息）
export const PRICING_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>定价 · Auxin Presets</title>
<meta name="description" content="Auxin Presets 定价与收费说明。" />
<link rel="stylesheet" href="/styles.css" />
</head>
<body>
<header class="site-header">
  <a class="brand" href="/"><span class="brand-dot"></span><span class="brand-name">Auxin Presets</span></a>
  <span class="brand-sub">AI 混音预设</span>
  <nav class="site-nav">
    <a class="nav-link" href="/studio">AI 混音工坊</a>
    <a class="nav-link" href="/">预设库</a>
    <a class="nav-link" href="/pricing">定价</a>
  </nav>
</header>
<main>
  <section class="pricing-page">
    <h1>定价</h1>
    <p class="pricing-note">当前预设库与 AI 混音工坊<strong>免费开放</strong>；付费定制与订阅即将上线。</p>

    <div class="pricing-grid">
      <div class="price-card">
        <h3>免费</h3>
        <div class="price-num">¥0</div>
        <ul>
          <li>预设库全部预设免费下载</li>
          <li>AI 混音工坊基础分析</li>
          <li>交付文件 + 安装指引</li>
        </ul>
        <div class="price-badge">当前已上线</div>
      </div>

      <div class="price-card highlight">
        <h3>单次定制生成</h3>
        <div class="price-num">¥9.9<span>/ 次</span></div>
        <ul>
          <li>上传音频，AI 定制生成专属预设</li>
          <li>交付 .ffp / .xps / .rcp / .fxchainpreset</li>
          <li>附调参说明与安装指引</li>
        </ul>
        <div class="price-badge">即将上线</div>
      </div>

      <div class="price-card">
        <h3>创作者订阅</h3>
        <div class="price-num">¥59<span>/ 月</span></div>
        <ul>
          <li>每月 10 次定制生成</li>
          <li>解锁全部付费预设</li>
          <li>优先支持与专属调音咨询</li>
        </ul>
        <div class="price-badge">即将上线</div>
      </div>
    </div>

    <p class="pricing-faq">付费功能上线前，本服务所有内容均免费提供。付款与退款规则见<a href="/terms">服务条款</a>。</p>
  </section>
</main>
<footer class="site-footer">
  <p>预设文件基于已破解并 round-trip 验证的插件格式直接生成 · 装载前建议在 DAW 里过一眼</p>
  <p class="footer-links">
    <a href="/terms">服务条款</a><span>·</span>
    <a href="/privacy">隐私政策</a><span>·</span>
    <a href="/pricing">定价</a><span>·</span>
    <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a>
  </p>
</footer>
</body>
</html>`;
