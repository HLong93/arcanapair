-- This database is scoped to arcanapair.com. Only the daily table is for reporting.
CREATE TABLE IF NOT EXISTS ap_funnel_daily (
  day TEXT NOT NULL, release TEXT NOT NULL, event TEXT NOT NULL,
  surface TEXT NOT NULL, cta_kind TEXT NOT NULL, hits INTEGER NOT NULL,
  PRIMARY KEY(day, release, event, surface, cta_kind)
);

-- Payment-internal, short-lived proof of the validated Waffo response. No URL or buyer data.
CREATE TABLE IF NOT EXISTS waffo_handoffs (
  ref TEXT PRIMARY KEY, target_digest TEXT NOT NULL, expires INTEGER NOT NULL,
  -- Pending, first 303 counted, or first 303 deliberately unmeasured.
  issued INTEGER NOT NULL DEFAULT 0 CHECK (issued IN (0, 1, -1))
);
CREATE INDEX IF NOT EXISTS waffo_handoff_expiry ON waffo_handoffs(expires);

CREATE TRIGGER IF NOT EXISTS ap_count_session AFTER INSERT ON waffo_handoffs
BEGIN
  INSERT INTO ap_funnel_daily VALUES(date('now', '+8 hours'), 'ap_v1', 'checkout_started', 'server', '', 1)
    ON CONFLICT DO UPDATE SET hits = hits + 1;
  DELETE FROM waffo_handoffs WHERE expires <= unixepoch() * 1000;
END;

CREATE TRIGGER IF NOT EXISTS ap_count_redirect AFTER UPDATE OF issued ON waffo_handoffs
WHEN OLD.issued = 0 AND NEW.issued = 1
BEGIN
  INSERT INTO ap_funnel_daily VALUES(date('now', '+8 hours'), 'ap_v1', 'checkout_redirect', 'server', '', 1)
    ON CONFLICT DO UPDATE SET hits = hits + 1;
END;
