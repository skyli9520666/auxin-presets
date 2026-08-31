-- Auxin Presets 目录产品表（M1 免费目录 / v2 接付费）
CREATE TABLE IF NOT EXISTS products (
  slug           TEXT PRIMARY KEY,          -- 'sm58-rap-tracking'
  name           TEXT NOT NULL,
  category       TEXT NOT NULL,             -- vocal / instrument / mixbus / color
  plugin_family  TEXT NOT NULL,             -- FabFilter / Waves / Canvas / UADx / T-RackS / Multi
  chain_type     TEXT NOT NULL,             -- tracking / mixing
  tags           TEXT NOT NULL DEFAULT '[]',-- JSON array
  description    TEXT NOT NULL DEFAULT '',
  spec_json      TEXT NOT NULL,             -- 前端详情页渲染（bands/chain 表）
  files_json     TEXT NOT NULL DEFAULT '[]',-- [{name, path}] path 相对 site 根
  install_md     TEXT NOT NULL DEFAULT '',  -- 安装指引 markdown
  price_cents    INTEGER NOT NULL DEFAULT 0,-- v1 全 0；注册付费后改
  is_free        INTEGER NOT NULL DEFAULT 1,
  downloads      INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
