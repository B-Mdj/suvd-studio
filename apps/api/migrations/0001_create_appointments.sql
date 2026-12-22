CREATE TABLE appointments (
  id INTEGER PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  service_id TEXT NOT NULL,
  stylist_id TEXT NOT NULL,
  date TEXT NOT NULL,        -- YYYY-MM-DD, Ulaanbaatar
  start_time TEXT NOT NULL,  -- HH:mm, Ulaanbaatar
  duration_min INTEGER NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  note TEXT,
  price INTEGER NOT NULL,    -- whole tugrik
  deposit INTEGER NOT NULL,
  invoice_id TEXT,           -- null until the invoice is created
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID')),
  created_at INTEGER NOT NULL -- epoch ms
);

CREATE INDEX idx_appointments_stylist_date ON appointments (stylist_id, date);
CREATE INDEX idx_appointments_invoice ON appointments (invoice_id);
