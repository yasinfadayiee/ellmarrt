CREATE TABLE IF NOT EXISTS tg_updates (
  update_id INTEGER PRIMARY KEY,
  payload TEXT NOT NULL,
  received_at INTEGER NOT NULL
);
