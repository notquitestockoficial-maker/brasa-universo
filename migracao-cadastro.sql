CREATE TABLE IF NOT EXISTS accounts (
  profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  cpf_hash TEXT UNIQUE NOT NULL,
  cpf_tail TEXT NOT NULL,
  full_name TEXT NOT NULL,
  birth TEXT NOT NULL,
  pass TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS login_fails (who TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS login_fails_who ON login_fails(who, at);
