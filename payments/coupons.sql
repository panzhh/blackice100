-- One row per coupon code. `session` is the Stripe page a card customer has open with it.
CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  percent REAL,
  amount REAL,
  session TEXT,
  used_by TEXT,
  used_at TEXT
);
