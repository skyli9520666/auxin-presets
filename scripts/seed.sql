INSERT INTO products
  (slug, name, category, plugin_family, chain_type, tags, description, spec_json, files_json, install_md, price_cents, is_free)
VALUES
  ('sm58-rap-tracking', 'SM58 Rap Tracking', 'vocal', 'FabFilter', 'tracking', '["Vocals","Rap","SM58","Tracking"]', 'SM58 说唱人声追踪 EQ —— 零延迟录音监听链。100Hz HPF 给 808 让位，压近讲效应，2.5k 提辅音咬字，5.5k 压存在感峰，10k 补动圈高频。', '{"name":"SM58 Rap Tracking","folder":"Kai Rap","tags":"Vocals,Rap,SM58,Tracking","description":"SM58 rap tracking EQ - monitor chain, zero latency. 100Hz HPF (808 space + plosives), 250/500 proximity + box cut, 2.5k consonant punch, 5.5k tames the SM58 presence peak, 10k shelf restores the dynamic-mic HF rolloff.","processing_mode":0,"targets":["Pro-Q 3","Pro-Q 4"],"bands":[{"shape":"lowcut","freq":100,"q":0.7,"slope":24},{"shape":"bell","freq":250,"gain":-3.5,"q":1.2},{"shape":"bell","freq":500,"gain":-2,"q":1.5},{"shape":"bell","freq":2500,"gain":2.5,"q":0.9},{"shape":"bell","freq":5500,"gain":-2,"q":2},{"shape":"highshelf","freq":10000,"gain":2,"q":0.7}]}', '[{"name":"SM58 Rap Tracking - Pro-Q 4.ffp","path":"presets/sm58-rap-tracking/SM58 Rap Tracking - Pro-Q 4.ffp"},{"name":"SM58 Rap Tracking - Pro-Q 3.ffp","path":"presets/sm58-rap-tracking/SM58 Rap Tracking - Pro-Q 3.ffp"}]', '# SM58 Rap Tracking

追踪 EQ（录音监听链）· Pro-Q 3 + Pro-Q 4 · **零延迟**

## 安装

- **Pro-Q 4**：把 `SM58 Rap Tracking - Pro-Q 4.ffp` 放到
  `C:\Users\Kai\Documents\FabFilter\Presets\Pro-Q 4\Kai Rap\`（没有 Kai Rap 文件夹就建一个）
- **Pro-Q 3**：把 `SM58 Rap Tracking - Pro-Q 3.ffp` 放到
  `C:\Users\Kai\Documents\FabFilter\Pro-Q 3\Kai Rap\`

Cubase 里 Pro-Q 预设浏览器 → Kai Rap → SM58 Rap Tracking。

## 这个预设干什么

100Hz HPF（808 空间 + 消喷音）· 250Hz −3.5（近讲浑浊）· 500Hz −2（盒感）·
2.5kHz +2.5（辅音攻击）· 5.5kHz −2（压 SM58 存在感峰）· 10kHz +2（补动圈高频衰减）。

Processing Mode = Zero Latency，录音监听专用。

## 先拧这两个钮

- 觉得太亮 → 5.5kHz 坑挖深到 −3
- 咬字不够 → 2.5kHz 推到 +3.5', 0, 1)
ON CONFLICT(slug) DO UPDATE SET
  name = excluded.name, category = excluded.category, plugin_family = excluded.plugin_family,
  chain_type = excluded.chain_type, tags = excluded.tags, description = excluded.description,
  spec_json = excluded.spec_json, files_json = excluded.files_json, install_md = excluded.install_md,
  price_cents = excluded.price_cents, is_free = excluded.is_free;
INSERT INTO products
  (slug, name, category, plugin_family, chain_type, tags, description, spec_json, files_json, install_md, price_cents, is_free)
VALUES
  ('udg-rap-tracking', 'UDG Rap Tracking', 'vocal', 'Multi', 'tracking', '["Vocals","Rap","Autotune","Tracking","Waves"]', 'UDG 说唱人声全链追踪 —— 纯 Waves 一键链（NS1 → Waves Tune Real-Time → Q10 → DeEsser → CLA-2A），直接生成 `.fxchainpreset` 拖进 Cubase，录音监听自动调音 + 压缩。', '{"name":"UDG Rap Tracking","folder":"UDG Rap","tags":"Vocals,Rap,UDG,Tracking,Dynamic","description":"UDG Rap tracking EQ - monitor chain, zero latency. 100Hz HPF (808 space + plosives), 250/500 proximity + box cut, 2.5k consonant punch, 5.5k tames the dynamic-mic presence peak, 10k shelf restores the HF rolloff. Male rap vocal on dynamic mic.","processing_mode":0,"targets":["Pro-Q 3","Pro-Q 4"],"bands":[{"shape":"lowcut","freq":100,"q":0.7,"slope":24},{"shape":"bell","freq":250,"gain":-3.5,"q":1.2},{"shape":"bell","freq":500,"gain":-2,"q":1.5},{"shape":"bell","freq":2500,"gain":2.5,"q":0.9},{"shape":"bell","freq":5500,"gain":-2,"q":2},{"shape":"highshelf","freq":10000,"gain":2,"q":0.7}]}', '[{"name":"UDG Rap Tracking.fxchainpreset","path":"presets/udg-rap-tracking/UDG Rap Tracking.fxchainpreset"},{"name":"UDG Rap Tracking - Pro-Q 4.ffp","path":"presets/udg-rap-tracking/UDG Rap Tracking - Pro-Q 4.ffp"},{"name":"UDG Rap Tracking - Pro-Q 3.ffp","path":"presets/udg-rap-tracking/UDG Rap Tracking - Pro-Q 3.ffp"}]', '# UDG Rap Tracking

说唱人声**一键追踪链** · 纯 Waves 直接合成 `.fxchainpreset` · 录音监听用

## 安装

1. **一键链**：把 `UDG Rap Tracking.fxchainpreset` 放到
   `C:\Users\Kai\Documents\Steinberg\FX Chain Presets\`
2. Cubase 轨道插入机架 → Load FX Chain Preset → UDG Rap Tracking

链内容：`NS1 降噪 → Waves Tune Real-Time 自动调音 → Q10 EQ → DeEsser → CLA-2A`。
自动调音在监听链里，录进去的文件是干净的（听湿录干）。

## 先拧这两个钮

- 调音太快/太机械 → WTR Retune Speed 调慢
- 压缩不够 → CLA-2A IN 旋钮推高（默认 Trim −4）

## Pro-Q 版本（可选）

嫌 Waves Tune 重？单 EQ 场景用 `UDG Rap Tracking - Pro-Q 4/3.ffp`，放法同 SM58。', 0, 1)
ON CONFLICT(slug) DO UPDATE SET
  name = excluded.name, category = excluded.category, plugin_family = excluded.plugin_family,
  chain_type = excluded.chain_type, tags = excluded.tags, description = excluded.description,
  spec_json = excluded.spec_json, files_json = excluded.files_json, install_md = excluded.install_md,
  price_cents = excluded.price_cents, is_free = excluded.is_free;
INSERT INTO products
  (slug, name, category, plugin_family, chain_type, tags, description, spec_json, files_json, install_md, price_cents, is_free)
VALUES
  ('folk-guitar-loop', 'Folk Guitar Loop', 'instrument', 'FabFilter', 'tracking', '["Guitar","Acoustic","Folk","Loop"]', '民谣木吉他循环录音 EQ —— 温和处理，75Hz HPF 保住低 E，200Hz 控琴体共振，2.5k 提拨弦清晰度，5k 压指套声，10k 补空气感。零延迟。', '{"name":"Folk Guitar Loop","folder":"Kai Guitar","tags":"Guitar,Acoustic,Folk,Loop,Recording","description":"Folk acoustic guitar tracking EQ for loop recording. Gentle moves: 75Hz low cut (preserves low E at 82Hz), 200Hz gentle body control, 2.5kHz pick clarity, 5kHz finger squeak tame, 10kHz air shelf. Zero latency.","processing_mode":0,"targets":["Pro-Q 3","Pro-Q 4"],"bands":[{"shape":"lowcut","freq":75,"q":0.7,"slope":12},{"shape":"bell","freq":200,"gain":-2,"q":0.9},{"shape":"bell","freq":2500,"gain":2.5,"q":0.8},{"shape":"bell","freq":5000,"gain":-1.5,"q":1.5},{"shape":"highshelf","freq":10000,"gain":2,"q":0.7}]}', '[{"name":"Folk Guitar Loop - Pro-Q 4.ffp","path":"presets/folk-guitar-loop/Folk Guitar Loop - Pro-Q 4.ffp"},{"name":"Folk Guitar Loop - Pro-Q 3.ffp","path":"presets/folk-guitar-loop/Folk Guitar Loop - Pro-Q 3.ffp"}]', '# Folk Guitar Loop

木吉他循环录音 EQ · Pro-Q 3 + Pro-Q 4 · **零延迟**

## 安装

- **Pro-Q 4**：`Folk Guitar Loop - Pro-Q 4.ffp` →
  `C:\Users\Kai\Documents\FabFilter\Presets\Pro-Q 4\Kai Guitar\`
- **Pro-Q 3**：`Folk Guitar Loop - Pro-Q 3.ffp` →
  `C:\Users\Kai\Documents\FabFilter\Pro-Q 3\Kai Guitar\`

## 这个预设干什么

全部动作 ≤ ±2.5dB，刻意保守——循环录音要和别的轨叠，不抢戏。
75Hz HPF（低 E 是 82Hz，保住琴体）· 200Hz −2（琴体共振）· 2.5k +2.5（拨弦清晰度）·
5k −1.5（指套声）· 10k +2（空气感）。

## 先拧这两个钮

- 太闷 → 200Hz 挖到 −3 / −4
- 太钝 → 2.5k 推到 +3.5 或 10k 推到 +3', 0, 1)
ON CONFLICT(slug) DO UPDATE SET
  name = excluded.name, category = excluded.category, plugin_family = excluded.plugin_family,
  chain_type = excluded.chain_type, tags = excluded.tags, description = excluded.description,
  spec_json = excluded.spec_json, files_json = excluded.files_json, install_md = excluded.install_md,
  price_cents = excluded.price_cents, is_free = excluded.is_free;
INSERT INTO products
  (slug, name, category, plugin_family, chain_type, tags, description, spec_json, files_json, install_md, price_cents, is_free)
VALUES
  ('rap-vocal-mix', 'AI Rap Vocal Mix', 'vocal', 'Multi', 'mixing', '["Vocals","Rap","SM58","Mixing"]', 'SM58 说唱人声混音链（4 插件全生成）：soothe2 动态去共振 → UAD LA-2A 光学压缩 → CLA-2A 音色压缩 → RC-20 磁带质感。混音总线插，无延迟限制。', '{"name":"AI Rap Vocal Mix","folder":"Kai Rap","tags":"Vocals,Rap,SM58,Mixing","description":"SM58 rap vocal mixing chain (4 plugins, all generated). soothe2 dynamic resonance suppression (180-8k bands), UAD LA-2A optical compression, CLA-2A tone compression, RC-20 tape texture. Inserts in order: soothe2 -> LA-2A -> CLA-2A -> RC-20.","chain":[{"plugin":"soothe2","preset":"AI-Rap-Vocal-Soothe.preset","dir":"Documents/oeksound/soothe2/Presets/","intent":"Dynamic resonance suppression instead of static EQ cuts. Bands target SM58 close-mic build-up (180Hz proximity, 450Hz box, 900Hz honk) and sibilance zone (5k). Mix at 70% keeps transients.","params":{"depth":5,"selectivity":3.5,"sharpness":4,"attack":1,"release":0.5,"mix":70,"band0 freq":180,"band1 freq":450,"band2 freq":900,"band3 freq":2200,"band4 freq":5000,"band5 freq":8000}},{"plugin":"UAD LA-2A","preset":"AI-Rap-Vocal-LA2A.json","dir":"Documents/Universal Audio/Presets/Plug-Ins/uaudio_teletronix_la-2a_tc/","intent":"Optical levelling compression - smooth, no transient damage. Compress mode (comp_limit=1), peak_reduct 0.6 = moderate GR.","params":{"peak_reduct":0.6,"gain":0.5,"comp_limit":1}},{"plugin":"Waves CLA-2A","preset":"AI-Rap-Vocal-CLA2A.xps","dir":"C:/Users/Public/Waves Audio/Plug-In Settings/CLA-2A User Presets/","intent":"Character compression (LA-2A circuit with Analog on). Trim -4 dB output trim; Knee soft.","params":{"PARAM_TRIM":-4,"PARAM_ANALOG":1,"PARAM_IN":1,"PARAM_KNEE":1}},{"plugin":"RC-20","preset":"AI-Rap-Vocal-RC20.RC20Preset","dir":"Documents/RC-20 Retro Color/00100/","intent":"Tape texture - 35% magnetic (wow/flutter warmth), light wobble 12%, digital section mostly off. Subtle, last in chain.","params":{"MacroMagneticAmount":0.35,"MacroMagneticEnable":1,"MacroWobbleAmount":0.12,"MacroWobbleEnable":1,"Digital_Mix":0.3,"MacroDigitalEnable":0,"InLevel_Unscaled":0.5,"OutLevel_Unscaled":0.5}}],"first_knobs":["soothe2 depth: 5 is light-to-medium; push to 7-8 for sibilant takes","LA-2A peak_reduct: 0.6 = moderate; raise toward 0.8 for consistent rap delivery","RC-20 MacroMagneticAmount: 0.35 is texture; 0.6+ becomes an effect"]}', '[{"name":"AI-Rap-Vocal-Soothe.preset","path":"presets/rap-vocal-mix/AI-Rap-Vocal-Soothe.preset"},{"name":"AI-Rap-Vocal-LA2A.json","path":"presets/rap-vocal-mix/AI-Rap-Vocal-LA2A.json"},{"name":"AI-Rap-Vocal-CLA2A.xps","path":"presets/rap-vocal-mix/AI-Rap-Vocal-CLA2A.xps"},{"name":"AI-Rap-Vocal-RC20.RC20Preset","path":"presets/rap-vocal-mix/AI-Rap-Vocal-RC20.RC20Preset"}]', '# AI Rap Vocal Mix

SM58 说唱人声**混音链**（4 插件全生成）· 插入顺序：
`soothe2 → UAD LA-2A → CLA-2A → RC-20`

## 安装

每个文件放进对应插件的用户预设目录：

| 插件 | 文件 | 放这里 |
|---|---|---|
| soothe2 | `AI-Rap-Vocal-Soothe.preset` | `C:\Users\Kai\Documents\oeksound\soothe2\Presets\` |
| UAD LA-2A | `AI-Rap-Vocal-LA2A.json` | `C:\Users\Kai\Documents\Universal Audio\Presets\Plug-Ins\uaudio_teletronix_la-2a_tc\` |
| CLA-2A | `AI-Rap-Vocal-CLA2A.xps` | `C:\Users\Public\Waves Audio\Plug-In Settings\CLA-2A User Presets\` |
| RC-20 | `AI-Rap-Vocal-RC20.RC20Preset` | `C:\Users\Kai\Documents\RC-20 Retro Color\00100\` |

逐个在插件预设浏览器里加载，按顺序插到人声轨（RC-20 可选，觉得抢戏就 bypass）。

## 各插件干什么

- **soothe2**：动态去共振，替掉静态 EQ 坑（180/450/900Hz 近讲堆积 + 5k 齿音），Mix 70% 保瞬态
- **LA-2A**：光学压缩，慢攻击不动瞬态，压音量摆动
- **CLA-2A**：音色压缩（Analog on, Trim −4），LA-2A 电路失真胶合人声
- **RC-20**：磁带质感（Magnetic 35%），「高级磁带」不是 lo-fi

## 先拧这三个钮

- soothe2 depth：5 是轻到中，齿音重推到 7-8
- LA-2A peak_reduct：0.6 适中，想更稳推到 0.8
- RC-20 Magnetic：0.35 是质感，0.6+ 就变效果了', 0, 1)
ON CONFLICT(slug) DO UPDATE SET
  name = excluded.name, category = excluded.category, plugin_family = excluded.plugin_family,
  chain_type = excluded.chain_type, tags = excluded.tags, description = excluded.description,
  spec_json = excluded.spec_json, files_json = excluded.files_json, install_md = excluded.install_md,
  price_cents = excluded.price_cents, is_free = excluded.is_free;
INSERT INTO products
  (slug, name, category, plugin_family, chain_type, tags, description, spec_json, files_json, install_md, price_cents, is_free)
VALUES
  ('master-bus-glue', 'AI Master Bus Glue', 'mixbus', 'Multi', 'mixing', '["Mixbus","Glue","Saturation"]', '母带总线胶合链（2 插件全生成）：RComp 1.5:1 总线压缩约 2-3dB GR 胶合，Goliath 透明总线饱和。插 RComp → Goliath，限幅在 Goliath 后面。', '{"name":"AI Master Bus Glue","tags":["Mixbus","Glue","Saturation"],"description":"2-bus glue + saturation, both generated. RComp THRESH -28 / RATIO 1.5 / ATTACK 200ms / RELEASE 500ms / OUTPUT 0; Goliath compressor + EQ on, default knobs, knob4 = drive.","chain":[{"plugin":"Waves RComp","preset":"AI-Master-Bus-RComp.xps","dir":"C:/Users/Public/Waves Audio/Plug-In Settings/RComp User Presets/","intent":"Bus glue, ~2-3dB GR on loudest sections. THRESH -28, RATIO 1.5, ATTACK 200ms, RELEASE 500ms.","params":{"THRESH":-28,"RATIO":1.5,"ATTACK":200,"RELEASE":500,"OUTPUT":0}},{"plugin":"Goliath","preset":"AI-Master-Bus-Goliath.rcp","dir":"C:/Users/Kai/Documents/ToneEmpire/Presets/GoliathV2/","intent":"Transparent bus saturation. Compressor + EQ stages on, default knobs; knob4 = drive.","params":{"knob4":0.5}}]}', '[{"name":"AI-Master-Bus-RComp.xps","path":"presets/master-bus-glue/AI-Master-Bus-RComp.xps"},{"name":"AI-Master-Bus-Goliath.rcp","path":"presets/master-bus-glue/AI-Master-Bus-Goliath.rcp"}]', '# AI Master Bus Glue

母带总线胶合链 · 2 插件全生成 · 插入顺序：`RComp → Goliath`

## 安装

| 插件 | 文件 | 放这里 |
|---|---|---|
| Waves RComp | `AI-Master-Bus-RComp.xps` | `C:\Users\Public\Waves Audio\Plug-In Settings\RComp User Presets\` |
| Goliath | `AI-Master-Bus-Goliath.rcp` | `C:\Users\Kai\Documents\ToneEmpire\Presets\GoliathV2\` |

2-bus 上按顺序插 RComp → Goliath，在插件预设浏览器加载。

## 各插件干什么

- **RComp**：THRESH −28 / RATIO 1.5 / ATTACK 200ms / RELEASE 500ms / OUTPUT 0 ——
  胶合，最响段落 ~2-3dB GR
- **Goliath**：压缩 + EQ 默认打开，透明总线饱和

## 先拧这两个钮

- 想压更多 → RComp THRESH 往下拉
- 想更胶 → Goliath knob4（drive）往上推

限幅器（Stealth Limiter / Pro-L 2）放 Goliath **后面**，ceiling −1dB。', 0, 1)
ON CONFLICT(slug) DO UPDATE SET
  name = excluded.name, category = excluded.category, plugin_family = excluded.plugin_family,
  chain_type = excluded.chain_type, tags = excluded.tags, description = excluded.description,
  spec_json = excluded.spec_json, files_json = excluded.files_json, install_md = excluded.install_md,
  price_cents = excluded.price_cents, is_free = excluded.is_free;