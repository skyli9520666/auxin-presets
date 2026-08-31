// 政策页内容（服务端内联，支付审核爬虫不跑 JS 也能看到完整内容）
// 服务条款 + 隐私政策。改动时保持两处一致：这里和任何对外展示的版本。
export const TERMS_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>服务条款 · Auxin Presets</title>
<meta name="description" content="Auxin Presets 服务条款。" />
<link rel="stylesheet" href="/styles.css" />
</head>
<body>
<header class="site-header">
  <a class="brand" href="/"><span class="brand-dot"></span><span class="brand-name">Auxin Presets</span></a>
  <span class="brand-sub">AI 混音预设</span>
  <nav class="site-nav">
    <a class="nav-link" href="/studio">AI 混音工坊</a>
    <a class="nav-link" href="/">预设库</a>
  </nav>
</header>
<main>
  <section class="policy-page">
    <h1>服务条款</h1>
    <p class="policy-meta">生效日期：2026-08-31 · AuxinUnion · 联系：<a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a></p>

    <h2>1. 服务说明</h2>
    <p>Auxin Presets（下称「本服务」）由 AuxinUnion 运营，向用户提供经过逆向分析与格式验证的音频插件预设文件
    （.ffp / .xps / .rcp / .fxchainpreset 等，下称「预设」），以及基于音频分析的预设推荐与生成服务（AI 混音工坊）。</p>

    <h2>2. 使用前提</h2>
    <ul>
      <li>你需年满 18 周岁，或在监护人陪同下使用本服务。</li>
      <li>你需拥有所使用 DAW 及插件（如 Pro-Q、Waves、Canvas Audio、UAD 等）的合法授权；本服务不提供任何插件本体。</li>
    </ul>

    <h2>3. 预设的许可</h2>
    <p>你获取的预设文件仅限你个人在已获授权的插件中使用。禁止转售、再分发、批量转授权，或将其用于商业再分发。</p>

    <h2>4. 分析与生成服务</h2>
    <p>「AI 混音工坊」的音频分析在你的浏览器本地完成，音频文件不上传。推荐结果由自动化分析引擎生成，仅供混音参考，
    不构成对任何特定结果的承诺。最终音色效果取决于你的素材、设备与个人操作。</p>

    <h2>5. 付款与退款</h2>
    <p>预设为数字交付产品。订单确认并下载后视为交付完成。因数字商品特性，已交付内容原则上不退款；若因服务方原因导致
    文件损坏或无法下载，请于购买后 14 日内联系 <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a>，
    我们将在核实后免费重新提供或安排退款。</p>

    <h2>6. 知识产权</h2>
    <p>本服务生成的预设文件、页面内容及分析结果的知识产权归 AuxinUnion 所有。Pro-Q、Waves、Canvas Audio、UAD 等均为
    各权利人的注册商标，本服务与其无任何隶属关系或背书关系。</p>

    <h2>7. 免责声明</h2>
    <p>本服务按「现状」提供。预设文件经过格式验证，但不同宿主/版本可能存在兼容差异，装载后请自行核对。我们不对任何因
    使用本服务造成的音质、业务或间接损失承担责任。</p>

    <h2>8. 可接受使用</h2>
    <p>禁止将本服务用于任何违法目的，包括但不限于侵犯第三方版权、破解或规避插件授权保护。</p>

    <h2>9. 违约与终止</h2>
    <p>本条款在您使用本服务期间持续有效。如您严重违反本条款（包括但不限于转售、再分发、违法使用预设，或绕过本服务的收费机制）、涉嫌欺诈行为，或法律另有要求，我们可暂停或终止您的账户与访问权限，并有权追偿由此造成的损失。</p>
    <p>如我方因非您违约的原因终止服务，将按比例退还您预付未使用部分的款项。</p>
    <p>您可随时通过 <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a> 联系我们删除您的账户及相关信息。</p>

    <h2>10. 条款变更</h2>
    <p>我们可能不时更新本条款。重大变更将通过网站公告通知。继续使用本服务即视为接受更新后的条款。</p>

    <h2>11. 联系我们</h2>
    <p>有关本条款的问题，请联系 <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a>。</p>
  </section>
</main>
<footer class="site-footer">
  <p>预设文件基于已破解并 round-trip 验证的插件格式直接生成 · 装载前建议在 DAW 里过一眼</p>
  <p class="footer-links">
    <a href="/terms">服务条款</a><span>·</span>
    <a href="/privacy">隐私政策</a><span>·</span>
    <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a>
  </p>
</footer>
</body>
</html>`;

export const PRIVACY_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>隐私政策 · Auxin Presets</title>
<meta name="description" content="Auxin Presets 隐私政策。" />
<link rel="stylesheet" href="/styles.css" />
</head>
<body>
<header class="site-header">
  <a class="brand" href="/"><span class="brand-dot"></span><span class="brand-name">Auxin Presets</span></a>
  <span class="brand-sub">AI 混音预设</span>
  <nav class="site-nav">
    <a class="nav-link" href="/studio">AI 混音工坊</a>
    <a class="nav-link" href="/">预设库</a>
  </nav>
</header>
<main>
  <section class="policy-page">
    <h1>隐私政策</h1>
    <p class="policy-meta">生效日期：2026-08-31 · AuxinUnion · 联系：<a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a></p>

    <h2>1. 概述</h2>
    <p>我们重视你的隐私。本政策说明 Auxin Presets 收集、使用和保护信息的方式。使用本网站即表示你同意本政策所述的处理方式。</p>

    <h2>2. 我们收集什么</h2>
    <ul>
      <li><b>你主动提供的信息</b>：当你通过邮件联系我们时，我们会收到你的邮箱地址及邮件内容。</li>
      <li><b>交易信息</b>：当你购买预设时（由第三方支付服务商处理），我们会收到订单号、购买内容与金额；支付卡号等敏感信息由支付服务商处理，我们不接触。</li>
      <li><b>技术信息</b>：访问本站时，Cloudflare 等基础设施会记录标准请求日志（如 IP、时间、访问页面）。</li>
      <li><b>音频分析</b>：AI 混音工坊的音频处理在你的浏览器本地完成，音频文件不上传至我们的服务器。</li>
    </ul>

    <h2>3. 我们如何使用</h2>
    <ul>
      <li>提供并改进服务、交付数字文件；</li>
      <li>处理订单与售后；</li>
      <li>防欺诈与保障网站安全；</li>
      <li>在法律允许范围内满足合规要求。</li>
    </ul>

    <h2>4. Cookie 与追踪</h2>
    <p>本网站当前不设置用于广告追踪的 Cookie。若未来引入访客统计或账户功能，我们会在此更新说明。</p>

    <h2>5. 第三方</h2>
    <p>本服务使用 Cloudflare（托管与 CDN）及第三方支付服务商（订单处理）。这些服务商按其自身隐私政策处理数据。</p>

    <h2>6. 数据保留</h2>
    <p>我们会按提供服务所必需的时间保留数据。订单记录依法规要求保留。你可随时要求我们删除与你有直接关联的个人信息。</p>

    <h2>7. 你的权利</h2>
    <p>你有权请求访问、更正或删除我们持有的与您相关的个人信息，可通过 <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a> 提出。</p>

    <h2>8. 儿童隐私</h2>
    <p>本服务不面向 13 岁以下儿童，也不有意收集其个人信息。</p>

    <h2>9. 政策变更</h2>
    <p>我们可能不时更新本政策，变更将在本页公布。</p>

    <h2>10. 联系我们</h2>
    <p>隐私相关问题请联系 <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a>。</p>
  </section>
</main>
<footer class="site-footer">
  <p>预设文件基于已破解并 round-trip 验证的插件格式直接生成 · 装载前建议在 DAW 里过一眼</p>
  <p class="footer-links">
    <a href="/terms">服务条款</a><span>·</span>
    <a href="/privacy">隐私政策</a><span>·</span>
    <a href="mailto:hi@auxinunion.me">hi@auxinunion.me</a>
  </p>
</footer>
</body>
</html>`;
