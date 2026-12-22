-- SQLite cannot change a CHECK constraint, so the table is rebuilt to allow new statuses.
CREATE TABLE appointments_new (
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
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'PAID', 'PAYMENT_AFTER_EXPIRY', 'CANCELLED')),
  refund_status TEXT NOT NULL DEFAULT 'NONE' CHECK (refund_status IN ('NONE', 'DUE', 'DONE')),
  payment_id TEXT,           -- QPay's id, needed to refund; null if QPay did not report one
  paid_at INTEGER,           -- epoch ms, null until the deposit arrives
  created_at INTEGER NOT NULL -- epoch ms
);

INSERT INTO appointments_new
  (id, reference, service_id, stylist_id, date, start_time, duration_min,
   name, phone, note, price, deposit, invoice_id, status, paid_at, created_at)
SELECT id, reference, service_id, stylist_id, date, start_time, duration_min,
       name, phone, note, price, deposit, invoice_id, status,
       CASE WHEN status = 'PAID' THEN created_at END, created_at
FROM appointments;

DROP TABLE appointments;
ALTER TABLE appointments_new RENAME TO appointments;

CREATE INDEX idx_appointments_stylist_date ON appointments (stylist_id, date);
CREATE INDEX idx_appointments_invoice ON appointments (invoice_id);
