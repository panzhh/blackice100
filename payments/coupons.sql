-- One row per coupon code. `session` is the Stripe page a card customer has open with it.
CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  percent REAL,
  amount REAL,
  price REAL, -- a test code: the whole order costs this, and nothing is booked
  session TEXT,
  used_by TEXT,
  used_at TEXT
);
