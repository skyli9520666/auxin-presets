// Seed: 复制 preset 文件到 public/presets/<slug>/，并生成 D1 upsert SQL。
// 用法: node scripts/seed.mjs   （生成 scripts/seed.sql，然后 wrangler d1 execute 跑它）
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const manifest = JSON.parse(readFileSync(join(root, "seed", "manifest.json"), "utf8"));

const sqlStr = (s) => `'${String(s).replace(/'/g, "''")}'`;

const rows = [];
for (const p of manifest.products) {
  const slug = p.slug;
  const destDir = join(root, "public", "presets", slug);
  mkdirSync(destDir, { recursive: true });

  const files = [];
  for (const f of p.files) {
    if (!existsSync(f.src)) {
      console.error(`[MISSING] ${slug}: ${f.src}`);
      continue;
    }
    copyFileSync(f.src, join(destDir, f.name));
    files.push({ name: f.name, path: `presets/${slug}/${f.name}` });
    console.log(`[COPY] ${slug}/${f.name}`);
  }

  let spec = null;
  if (p.spec_source && existsSync(p.spec_source)) {
    spec = JSON.parse(readFileSync(p.spec_source, "utf8"));
  }
  const spec_json = JSON.stringify(spec ?? p.spec ?? {});
  const files_json = JSON.stringify(files);
  const tags_json = JSON.stringify(p.tags ?? []);
  const description = p.description || spec?.description || p.name;

  rows.push(`INSERT INTO products
  (slug, name, category, plugin_family, chain_type, tags, description, spec_json, files_json, install_md, price_cents, is_free)
VALUES
  (${sqlStr(slug)}, ${sqlStr(p.name)}, ${sqlStr(p.category)}, ${sqlStr(p.plugin_family)}, ${sqlStr(p.chain_type)}, ${sqlStr(tags_json)}, ${sqlStr(description)}, ${sqlStr(spec_json)}, ${sqlStr(files_json)}, ${sqlStr(p.install_md)}, 0, 1)
ON CONFLICT(slug) DO UPDATE SET
  name = excluded.name, category = excluded.category, plugin_family = excluded.plugin_family,
  chain_type = excluded.chain_type, tags = excluded.tags, description = excluded.description,
  spec_json = excluded.spec_json, files_json = excluded.files_json, install_md = excluded.install_md,
  price_cents = excluded.price_cents, is_free = excluded.is_free;`);
}

writeFileSync(join(root, "scripts", "seed.sql"), rows.join("\n"));
console.log(`\nWrote scripts/seed.sql (${rows.length} upserts)`);
