// Auxin Presets SPA — 无构建，history API 路由
(() => {
  "use strict";

  const app = document.getElementById("app");

  const CATS = [
    { key: "all", label: "全部" },
    { key: "vocal", label: "人声" },
    { key: "instrument", label: "乐器" },
    { key: "mixbus", label: "母带" },
  ];
  const CHAINS = [
    { key: "all", label: "全部" },
    { key: "tracking", label: "录音监听" },
    { key: "mixing", label: "混音" },
  ];
  let catFilter = "all";
  let chainFilter = "all";
  let listCache = null;

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  async function api(path) {
    const r = await fetch(path);
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmtBytes = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : (b / 1024).toFixed(0) + " KB");
  const fmtDur = (s) => (s >= 60 ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : s.toFixed(1) + "s");

  // ---------- 迷你 markdown 渲染（覆盖 install_md 用到的子集） ----------
  function mdToHtml(md) {
    const lines = String(md).replace(/\r/g, "").split("\n");
    let html = "";
    let list = null; // 'ul' | 'ol' | null
    let table = [];

    const closeList = () => {
      if (list) { html += `</${list}>`; list = null; }
    };
    const flushTable = () => {
      if (!table.length) return;
      let h = "<table><thead><tr>";
      const header = table[0].map((c) => `<th>${inline(c)}</th>`).join("");
      h += header + "</tr></thead><tbody>";
      for (let i = 2; i < table.length; i++) {
        h += "<tr>" + table[i].map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>";
      }
      html += h + "</tbody></table>";
      table = [];
    };

    for (const raw of lines) {
      const line = raw.trimEnd();
      if (!line.trim()) { closeList(); flushTable(); continue; }

      if (line.startsWith("|")) {
        closeList();
        const cells = line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (/^-{2,}$/.test(cells[0])) continue; // 分隔行
        table.push(cells);
        continue;
      }
      flushTable();
      if (line.startsWith("### ")) { closeList(); html += `<h3>${inline(line.slice(4))}</h3>`; continue; }
      if (line.startsWith("## ")) { closeList(); html += `<h2>${inline(line.slice(3))}</h2>`; continue; }
      if (line.startsWith("# ")) { closeList(); html += `<h2>${inline(line.slice(2))}</h2>`; continue; }
      if (/^[-*] /.test(line)) {
        if (list !== "ul") { closeList(); list = "ul"; html += "<ul>"; }
        html += `<li>${inline(line.slice(2))}</li>`; continue;
      }
      if (/^\d+\. /.test(line)) {
        if (list !== "ol") { closeList(); list = "ol"; html += "<ol>"; }
        html += `<li>${inline(line.replace(/^\d+\. /, ""))}</li>`; continue;
      }
      closeList();
      html += `<p>${inline(line)}</p>`;
    }
    closeList();
    flushTable();
    return html;
  }

  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  // ---------- 列表视图 ----------
  function renderList() {
    document.title = "Auxin Presets · AI 混音预设库";
    app.innerHTML = `
      <section class="hero">
        <h1>把音频交给 AI，拿回能用的混音预设</h1>
        <p class="tagline">丢一段音频进混音工坊，多模态分析引擎提取波形与频谱特征，匹配并交付你专属的
        DAW 插件预设——Pro-Q / Waves / Canvas / UADx 真文件，每个都附「为什么这么调」。</p>
        <div class="cta-row">
          <a class="cta-primary" href="/studio" data-nav>打开 AI 混音工坊 →</a>
          <a class="cta-ghost" href="#catalog">浏览预设库</a>
        </div>
      </section>

      <section class="pricing-section" id="pricing">
        <h2>定价</h2>
        <p class="pricing-note">预设库与 AI 混音工坊<strong>当前免费开放</strong>；付费定制与订阅即将上线。</p>
        <div class="pricing-grid">
          <div class="price-card">
            <h3>免费</h3>
            <div class="price-num">¥0</div>
            <ul><li>预设库全部预设免费下载</li><li>AI 混音工坊基础分析</li><li>交付文件 + 安装指引</li></ul>
            <div class="price-badge">当前已上线</div>
          </div>
          <div class="price-card highlight">
            <h3>单次定制生成</h3>
            <div class="price-num">¥9.9<span>/ 次</span></div>
            <ul><li>上传音频，AI 定制生成专属预设</li><li>交付 .ffp / .xps / .rcp / .fxchainpreset</li><li>附调参说明与安装指引</li></ul>
            <div class="price-badge">即将上线</div>
          </div>
          <div class="price-card">
            <h3>创作者订阅</h3>
            <div class="price-num">¥59<span>/ 月</span></div>
            <ul><li>每月 10 次定制生成</li><li>解锁全部付费预设</li><li>优先支持</li></ul>
            <div class="price-badge">即将上线</div>
          </div>
        </div>
        <p class="pricing-faq">付款与退款规则见<a href="/terms">服务条款</a> · <a href="/pricing">查看完整定价页 →</a></p>
      </section>

      <section id="catalog">
        <h2 style="font-size:19px;margin:6px 0 16px">预设库 · 已破解格式直接生成</h2>
        <div class="filters">
        <div class="filter-group"><span class="fg-label">类型</span>
          ${CATS.map((c) => `<span class="chip" data-cat="${c.key}">${c.label}</span>`).join("")}
        </div>
        <div class="filter-group"><span class="fg-label">用途</span>
          ${CHAINS.map((c) => `<span class="chip" data-chain="${c.key}">${c.label}</span>`).join("")}
        </div>
      </div>
        <div class="grid" id="grid"><div class="loading">载入目录…</div></div>
      </section>`;

    document.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (chip.dataset.cat) catFilter = chip.dataset.cat;
        if (chip.dataset.chain) chainFilter = chip.dataset.chain;
        updateChips();
        drawGrid();
      });
    });
    updateChips();

    (async () => {
      try {
        if (!listCache) listCache = await api("/api/presets");
        drawGrid();
      } catch (e) {
        document.getElementById("grid").innerHTML =
          `<div class="error">加载失败：${esc(e.message)}</div>`;
      }
    })();
  }

  function updateChips() {
    document.querySelectorAll(".chip").forEach((chip) => {
      const on = (chip.dataset.cat && chip.dataset.cat === catFilter) ||
        (chip.dataset.chain && chip.dataset.chain === chainFilter);
      chip.classList.toggle("active", on);
    });
  }

  function drawGrid() {
    const grid = document.getElementById("grid");
    const items = (listCache?.products ?? []).filter((p) => {
      if (catFilter !== "all" && p.category !== catFilter) return false;
      if (chainFilter !== "all" && p.chain_type !== chainFilter) return false;
      return true;
    });
    if (!items.length) {
      grid.innerHTML = `<div class="empty">没有匹配的预设</div>`;
      return;
    }
    grid.innerHTML = items.map((p) => `
      <a class="card" href="/presets/${esc(p.slug)}" data-nav>
        <div class="card-top">
          <span class="badge plugin">${esc(p.plugin_family)}</span>
          <span class="badge">${esc(p.chain_label)}</span>
        </div>
        <h2>${esc(p.name)}</h2>
        <p>${esc(p.description)}</p>
        <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="card-meta">
          <span class="dl-count">↓ ${p.downloads ?? 0} 下载</span>
          <span class="badge">${esc(p.category_label)}</span>
        </div>
      </a>`).join("");
  }

  // ---------- 详情视图 ----------
  function renderDetail(slug) {
    app.innerHTML = `<a class="back" href="/" data-nav>← 返回目录</a><div class="loading">载入…</div>`;
    (async () => {
      try {
        const p = await api(`/api/presets/${encodeURIComponent(slug)}`);
        document.title = `${p.name} · Auxin Presets`;
        app.innerHTML = `
          <a class="back" href="/" data-nav>← 返回目录</a>
          <section class="detail-head">
            <div class="badges">
              <span class="badge plugin">${esc(p.plugin_family)}</span>
              <span class="badge">${esc(p.category_label)}</span>
              <span class="badge">${esc(p.chain_label)}</span>
            </div>
            <h1>${esc(p.name)}</h1>
            <p class="desc">${esc(p.description)}</p>
            <p class="install-note">↓ ${p.downloads ?? 0} 次下载 · 格式已 round-trip 验证，装载后建议在 DAW 里过一眼</p>
          </section>

          <section class="section" id="files-section"></section>
          <section class="section" id="spec-section"></section>
          <section class="section" id="install-section"></section>
        `;
        renderFiles(p);
        renderSpec(p);
        renderInstall(p);
        app.querySelectorAll("[data-nav]").forEach((a) =>
          a.addEventListener("click", (e) => {
            e.preventDefault();
            history.pushState({}, "", a.getAttribute("href"));
            route();
          })
        );
      } catch (e) {
        app.innerHTML = `<a class="back" href="/" data-nav>← 返回目录</a>
          <div class="error">加载失败：${esc(e.message)}</div>`;
      }
    })();
  }

  function renderFiles(p) {
    const files = p.files || [];
    if (!files.length) return;
    document.getElementById("files-section").innerHTML = `
      <h3>下载文件 <span class="hint">${files.length} 个 · 点击下载</span></h3>
      <div class="files-list">
        ${files.map((f) => `
          <div class="file-row">
            <span class="fname">${esc(f.name)}</span>
            <a class="btn" href="/api/download/${esc(p.slug)}?file=${encodeURIComponent(f.name)}">下载</a>
          </div>`).join("")}
      </div>`;
  }

  function renderSpec(p) {
    const spec = p.spec || {};
    let html = "";
    if (Array.isArray(spec.bands) && spec.bands.length) {
      html = `<h3>EQ 规格 <span class="hint">每个 band 的为什么</span></h3><table>
        <thead><tr><th>#</th><th>形状</th><th>频率</th><th>增益</th><th>Q</th><th>斜率</th></tr></thead><tbody>` +
        spec.bands.map((b, i) => {
          const gain = b.gain != null ? `<td class="gain ${b.gain >= 0 ? "gain-pos" : "gain-neg"}">${b.gain >= 0 ? "+" : ""}${b.gain} dB</td>` : "<td>—</td>";
          return `<tr><td>${i + 1}</td><td>${esc(b.shape)}</td><td class="freq">${b.freq} Hz</td>${gain}<td>${b.q ?? "—"}</td><td>${b.slope ? b.slope + " dB/oct" : "—"}</td></tr>`;
        }).join("") + `</tbody></table>`;
    } else if (Array.isArray(spec.chain) && spec.chain.length) {
      html = `<h3>链上插件 <span class="hint">按顺序插入</span></h3><table>
        <thead><tr><th>顺序</th><th>插件</th><th>预设文件</th><th>意图</th></tr></thead><tbody>` +
        spec.chain.map((c, i) => `<tr>
          <td>${i + 1}</td>
          <td>${esc(c.plugin)}</td>
          <td class="freq">${esc(c.preset)}</td>
          <td>${esc(c.intent)}</td>
        </tr>`).join("") + `</tbody></table>`;
    }
    if (Array.isArray(spec.first_knobs) && spec.first_knobs.length) {
      html += `<p style="margin-top:14px;font-size:13px;color:var(--muted)"><strong>先拧这些：</strong>` +
        spec.first_knobs.map((k) => `<br>· ${esc(k)}`).join("") + `</p>`;
    }
    const el = document.getElementById("spec-section");
    if (html) el.innerHTML = html;
    else el.remove();
  }

  function renderInstall(p) {
    if (!p.install_md) return;
    document.getElementById("install-section").innerHTML =
      `<h3>安装与使用</h3><div class="markdown">${mdToHtml(p.install_md)}</div>`;
  }

  // ---------- Studio：丢音频 → AI 分析 → 交付预设（壳子 SaaS） ----------
  function renderStudio() {
    document.title = "AI 混音工坊 · Auxin Presets";
    app.innerHTML = `
      <section class="studio-hero">
        <span class="pill">Auxin 分析引擎 v0</span>
        <h1>把你的音频，变成混音预设</h1>
        <p>丢一段音频进来，分析引擎在浏览器本地提取波形与频谱特征，服务端匹配预设并交付你专属的 DAW 插件预设文件。</p>
        <div class="steps">
          <span class="step"><b>1</b> 丢音频</span>
          <span class="step-arrow">→</span>
          <span class="step"><b>2</b> AI 分析</span>
          <span class="step-arrow">→</span>
          <span class="step"><b>3</b> 拿预设</span>
        </div>
      </section>

      <div id="studio-drop" class="dropzone" role="button" tabindex="0">
        <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <p class="dz-main">拖音频到这里，或 <b>点击选择文件</b></p>
        <p class="dz-sub">支持 MP3 / WAV / FLAC / M4A · 分析在本机浏览器完成，音频不上传</p>
        <input type="file" id="studio-file" accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a,.aac,.aiff" hidden />
      </div>

      <section id="studio-analysis" class="studio-panel hidden">
        <div class="wave-wrap">
          <canvas id="wave-canvas"></canvas>
          <div class="wave-meta">
            <span id="file-name"></span>
            <button id="btn-play" class="btn ghost" type="button">播放</button>
            <span id="file-dur" class="muted"></span>
          </div>
        </div>
        <div class="analysis-stages">
          <div class="stage" data-stage="1"><span class="st-icon"></span><span>波形特征提取</span><span class="st-detail"></span></div>
          <div class="stage" data-stage="2"><span class="st-icon"></span><span>频谱特征分析</span><span class="st-detail"></span></div>
          <div class="stage" data-stage="3"><span class="st-icon"></span><span>音色分类</span><span class="st-detail"></span></div>
          <div class="stage" data-stage="4"><span class="st-icon"></span><span>预设匹配与交付</span><span class="st-detail"></span></div>
        </div>
      </section>

      <section id="studio-result" class="studio-panel hidden">
        <div class="result-head">
          <span class="pill ok">✓ 分析完成</span>
          <span class="muted" id="result-signal"></span>
        </div>
        <div class="result-card" id="result-card"></div>
      </section>
    `;
    bindStudio();
  }

  function bindStudio() {
    const dropzone = document.getElementById("studio-drop");
    const input = document.getElementById("studio-file");
    const btnPlay = document.getElementById("btn-play");

    let file = null, audioBuffer = null, mono = null, features = null;
    let actx = null, src = null;

    const AUDIO_RE = /\.(mp3|wav|flac|ogg|m4a|aac|wma|aiff|aif)$/i;

    function onFile(f) {
      if (!f) return;
      if (!/audio/i.test(f.type || "") && !AUDIO_RE.test(f.name)) {
        document.getElementById("file-name").textContent = "请选择音频文件（mp3/wav/flac/m4a）";
        return;
      }
      file = f;
      document.getElementById("file-name").textContent = f.name + " · " + fmtBytes(f.size);
      runAnalysis();
    }

    dropzone.addEventListener("click", () => input.click());
    dropzone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    input.addEventListener("change", () => onFile(input.files[0]));
    ["dragover", "dragenter"].forEach((ev) =>
      dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("dragging"); }));
    ["dragleave", "drop"].forEach((ev) =>
      dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("dragging"); }));
    dropzone.addEventListener("drop", (e) => onFile(e.dataTransfer.files[0]));

    btnPlay.addEventListener("click", async () => {
      if (!audioBuffer) return;
      if (!actx) return;
      if (actx.state === "suspended") await actx.resume();
      if (src) { try { src.stop(); } catch (e) {} src = null; }
      src = actx.createBufferSource();
      src.buffer = audioBuffer;
      src.connect(actx.destination);
      src.onended = () => { btnPlay.textContent = "播放"; };
      src.start();
      btnPlay.textContent = "停止";
    });

    function setStage(idx, state, detail) {
      const el = document.querySelector(`.stage[data-stage="${idx}"]`);
      if (!el) return;
      el.classList.remove("busy", "ok", "fail");
      el.classList.add(state);
      const icon = el.querySelector(".st-icon");
      icon.textContent = state === "ok" ? "✓" : state === "busy" ? "…" : state === "fail" ? "✕" : "";
      const d = el.querySelector(".st-detail");
      if (detail !== undefined) d.textContent = detail;
    }
    function resetStages() {
      document.querySelectorAll(".stage").forEach((el) => {
        el.classList.remove("busy", "ok", "fail");
        el.querySelector(".st-icon").textContent = "";
        el.querySelector(".st-detail").textContent = "";
      });
    }

    async function runAnalysis() {
      const analysis = document.getElementById("studio-analysis");
      const result = document.getElementById("studio-result");
      result.classList.add("hidden");
      analysis.classList.remove("hidden");
      resetStages();

      // 阶段 1：解码 + 波形（真）
      setStage(1, "busy", "解码音频…");
      try {
        const ab = await file.arrayBuffer();
        if (actx) { try { actx.close(); } catch (e) {} }
        actx = new (window.AudioContext || window.webkitAudioContext)();
        audioBuffer = await actx.decodeAudioData(ab);
        mono = mixToMono(audioBuffer);
      } catch (e) {
        setStage(1, "fail", "无法解码此文件");
        console.error(e);
        return;
      }
      drawWaveform();
      document.getElementById("file-dur").textContent = "时长 " + fmtDur(audioBuffer.duration);
      setStage(1, "ok", fmtDur(audioBuffer.duration));

      // 阶段 2：频谱特征（真 DSP）
      setStage(2, "busy", "提取频谱特征…");
      await sleep(250);
      try {
        features = await computeFeatures(mono, audioBuffer.sampleRate);
      } catch (e) {
        setStage(2, "fail", "特征提取失败");
        console.error(e);
        return;
      }
      setStage(2, "ok", `质心 ${Math.round(features.centroid).toLocaleString()} Hz · 低频 ${Math.round(features.lowBand * 100)}%`);

      // 阶段 3：音色分类（服务端规则引擎）
      setStage(3, "busy", "分类音色…");
      await sleep(400);
      let ar;
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ features }),
        });
        ar = await res.json();
        if (!res.ok) throw new Error(ar.error || "analyze failed");
      } catch (e) {
        setStage(3, "fail", "分析服务暂不可用");
        console.error(e);
        return;
      }
      setStage(3, "ok", ar.signal_guess);

      // 阶段 4：匹配与交付
      setStage(4, "busy", "匹配预设…");
      await sleep(350);
      setStage(4, "ok", `${ar.recommendation.name} · 置信度 ${ar.recommendation.confidence}%`);
      renderResult(ar);
    }

    function drawWaveform() {
      const canvas = document.getElementById("wave-canvas");
      if (!canvas || !mono) return;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 600, h = canvas.clientHeight || 96;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const g = canvas.getContext("2d");
      g.scale(dpr, dpr);
      g.clearRect(0, 0, w, h);
      const n = mono.length;
      const pts = Math.max(1, Math.min(Math.floor(w), n));
      const step = Math.max(1, Math.floor(n / pts));
      const midY = h / 2;
      g.strokeStyle = "#34d399";
      g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 0; i < pts; i++) {
        let mn = 0, mx = 0;
        const start = i * step;
        for (let j = 0; j < step; j++) {
          const s = mono[start + j] || 0;
          if (s < mn) mn = s;
          if (s > mx) mx = s;
        }
        const x = (i / pts) * w;
        g.moveTo(x, midY - mx * midY * 0.88);
        g.lineTo(x, midY - mn * midY * 0.88);
      }
      g.stroke();
    }

    function renderResult(ar) {
      const card = document.getElementById("result-card");
      const signalEl = document.getElementById("result-signal");
      signalEl.textContent = "信号判定：" + ar.signal_guess;
      const r = ar.recommendation;
      card.innerHTML = `
        <div class="result-top">
          <div>
            <div class="result-name">${esc(r.name)}</div>
            <div class="result-meta">
              <span class="badge plugin">${esc(r.plugin_family)}</span>
              <span class="badge">${esc(r.chain_label)}</span>
              <span class="badge">${esc(r.category_label)}</span>
            </div>
          </div>
          <div class="conf-wrap">
            <div class="conf-num">${r.confidence}%</div>
            <div class="conf-bar"><i style="width:${r.confidence}%"></i></div>
            <div class="conf-label">匹配置信度</div>
          </div>
        </div>
        <p class="result-reason">${esc(ar.reason)} → 匹配到 <b>${esc(r.name)}</b>，预设文件已生成。</p>
        <div class="result-files">
          ${(r.files || []).map((f) => `
            <div class="file-row">
              <span class="fname">${esc(f.name)}</span>
              <a class="btn" href="/api/download/${esc(r.slug)}?file=${encodeURIComponent(f.name)}">下载</a>
            </div>`).join("")}
        </div>
        <div class="result-actions">
          <a class="btn ghost" href="/presets/${esc(r.slug)}" data-nav>查看完整说明</a>
          <button class="btn ghost" id="btn-retry" type="button">换一段音频重试</button>
        </div>
        ${(ar.alternatives || []).length ? `
          <div class="result-alts">
            ${ar.alternatives.map((a) => `<a class="alt-chip" href="/presets/${esc(a.slug)}" data-nav>备选：${esc(a.name)}</a>`).join("")}
          </div>` : ""}
      `;
      document.getElementById("btn-retry").addEventListener("click", () => {
        file = null; audioBuffer = null; mono = null; features = null;
        document.getElementById("studio-result").classList.add("hidden");
        document.getElementById("studio-analysis").classList.add("hidden");
        document.getElementById("file-name").textContent = "";
        document.getElementById("file-dur").textContent = "";
        input.value = "";
        resetStages();
        document.getElementById("studio-drop").scrollIntoView({ behavior: "smooth" });
      });
      app.querySelectorAll("[data-nav]").forEach((a) =>
        a.addEventListener("click", (e) => {
          e.preventDefault();
          history.pushState({}, "", a.getAttribute("href"));
          route();
        })
      );
      document.getElementById("studio-result").classList.remove("hidden");
      document.getElementById("studio-result").scrollIntoView({ behavior: "smooth" });
    }
  }

  // 音频特征：混合单声道 + 时域（RMS/过零）+ 频谱（OfflineAudioContext 多窗口平均）
  function mixToMono(buf) {
    const len = buf.length;
    const data = new Float32Array(len);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) data[i] += ch[i] / buf.numberOfChannels;
    }
    return data;
  }

  function fftWindow(slice, sampleRate, fftSize) {
    return new Promise((resolve, reject) => {
      try {
        const off = new OfflineAudioContext(1, slice.length, sampleRate);
        const buf = off.createBuffer(1, slice.length, sampleRate);
        buf.copyToChannel(slice, 0);
        const srcNode = off.createBufferSource();
        srcNode.buffer = buf;
        const an = off.createAnalyser();
        an.fftSize = fftSize;
        an.smoothingTimeConstant = 0;
        srcNode.connect(an);
        an.connect(off.destination);
        srcNode.start();
        off.startRendering().then(() => {
          const freq = new Uint8Array(an.frequencyBinCount);
          an.getByteFrequencyData(freq);
          resolve(freq);
        }).catch(reject);
      } catch (e) { reject(e); }
    });
  }

  async function computeFeatures(mono, sampleRate) {
    const n = Math.min(mono.length, sampleRate * 30); // 只看前 30 秒
    let sumSq = 0, peak = 0, zc = 0;
    for (let i = 0; i < n; i++) {
      const s = mono[i];
      sumSq += s * s;
      if (Math.abs(s) > peak) peak = Math.abs(s);
      if (i > 0 && Math.sign(s) !== Math.sign(mono[i - 1])) zc++;
    }
    const rms = Math.sqrt(sumSq / n);
    const zcr = zc / n;
    const duration = n / sampleRate;

    // 频谱：8 个窗口平均（超短音频退化为 1 窗）
    const FFT = 2048;
    const WIN = 8192;
    const binCount = FFT / 2;
    const accum = new Float32Array(binCount);
    const windows = n < WIN ? 1 : 8;
    const step = n < WIN ? 0 : Math.max(WIN, Math.floor((n - WIN) / (windows - 1)));
    for (let w = 0; w < windows; w++) {
      const start = Math.max(0, Math.min(w * step, n - WIN));
      const mags = await fftWindow(mono.subarray(start, start + WIN), sampleRate, FFT);
      for (let i = 0; i < binCount; i++) accum[i] += mags[i];
    }
    for (let i = 0; i < binCount; i++) accum[i] /= windows;

    const binHz = sampleRate / FFT;
    let low = 0, mid = 0, high = 0, total = 0, centNum = 0;
    for (let i = 1; i < binCount; i++) {
      const hz = i * binHz;
      const m = accum[i];
      if (hz < 200) low += m;
      else if (hz < 4000) mid += m;
      else high += m;
      total += m;
      centNum += hz * m;
    }
    return {
      duration,
      rms,
      peak,
      zcr,
      centroid: total > 0 ? centNum / total : 2000,
      lowBand: total > 0 ? low / total : 0.2,
      midBand: total > 0 ? mid / total : 0.5,
      highBand: total > 0 ? high / total : 0.3,
    };
  }

  // ---------- 路由 ----------
  function route() {
    if (location.pathname === "/studio") { renderStudio(); return; }
    const m = location.pathname.match(/^\/presets\/([^/]+)\/?$/);
    if (m) { renderDetail(decodeURIComponent(m[1])); return; }
    renderList();
  }

  window.addEventListener("popstate", route);

  // 点击普通链接用 history 接管，避免整页刷新
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-nav]");
    if (a) {
      e.preventDefault();
      history.pushState({}, "", a.getAttribute("href"));
      route();
    }
  });

  // 延迟到 DOM 就绪后渲染一次
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", route);
  } else {
    route();
  }
})();
