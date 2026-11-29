CREATE TABLE bookings (
  reference TEXT PRIMARY KEY NOT NULL,
  service TEXT NOT NULL,
  day TEXT NOT NULL,
  start_minute INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  customer TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX bookings_day_time ON bookings (day, start_minute);
--> statement-breakpoint
CREATE TABLE occupied_slots (
  day TEXT NOT NULL,
  minute INTEGER NOT NULL,
  booking_ref TEXT NOT NULL REFERENCES bookings(reference),
  PRIMARY KEY (day, minute)
);
