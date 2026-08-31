# Auxin Presets

> 把音频交给 AI，拿回能用的混音预设。

在线服务：**丢音频 → AI 分析 → 交付 DAW 可直接加载的真实插件预设文件**。
不是参数教程，是真文件（`.ffp` / `.xps` / `.rcp` / `.fxchainpreset`）。

线上地址：<https://presets.auxinunion.me>

## 功能

| 模块 | 说明 |
|---|---|
| **AI 混音工坊** `/studio` | 拖拽音频 → 浏览器 Web Audio 真算波形/频谱特征 → 服务端匹配预设 → 交付文件。音频不上传。 |
| **预设库** `/` | 已破解并 round-trip 验证的插件预设，直接下载，附「为什么这么调」说明 |
| **政策页** `/terms` `/privacy` `/pricing` | 服务端渲染，不依赖 JS |

## 技术栈

- **Cloudflare Worker**（零依赖 TypeScript）+ 静态资产 + D1 + R2（v2）
- **前端**：vanilla JS SPA，无构建工具
- **DSP**：浏览器 Web Audio API（`OfflineAudioContext` + `AnalyserNode`，8 窗口 FFT 平均），音频全程留在本地
- **匹配引擎**：服务端规则引擎，按特征画像（PROFILES）推荐预设 + 置信度

## 插件预设格式

预设文件由逆向解码的格式直接生成：

- FabFilter `.ffp`（Pro-Q 1-4 / Pro-C / Pro-DS / Pro-G / Pro-L / Pro-MB / Saturn / Timeless 等）
- Waves `.xps`（241 个插件）
- Canvas Audio / Goliath `YummyParamTree`
- UADx JSON+chunk
- T-RackS 6 XML（50 模块）
- Cubase `.fxchainpreset`（一键链，纯 Waves 直建）

**4967 / 4967 个工厂预设 round-trip 字节级一致**。

## 开发

```bash
# 本地起 Worker（含静态资产）
wrangler dev

# 部署
wrangler deploy

# 目录产品入库（seed/manifest.json → 复制文件 + 生成 SQL → 写 D1）
node scripts/seed.mjs
wrangler d1 execute cloudflare-pay-db --remote --file scripts/seed.sql
```

## 目录

```
src/         Worker：API（presets/analyze/download）+ 内联政策/定价页
public/      静态 SPA + presets/<slug>/ 预设文件
seed/        目录产品清单（manifest.json）
scripts/     入库脚本
migrations/  D1 schema
```

## License

[MIT](LICENSE)
