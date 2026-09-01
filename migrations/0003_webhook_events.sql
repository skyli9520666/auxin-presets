-- Waffo Pancake webhook 事件留档（验签通过后写入）
CREATE TABLE IF NOT EXISTS webhook_events (
  id         TEXT PRIMARY KEY,             -- Waffo event id
  type       TEXT NOT NULL,                -- order.completed / subscription.* / refund.*
  mode       TEXT NOT NULL DEFAULT 'test', -- test / live
  payload    TEXT NOT NULL,                -- 原始 body（JSON 文本）
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_webhook_events_type ON webhook_events(type);
