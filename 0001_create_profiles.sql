CREATE TABLE IF NOT EXISTS profiles (
  username TEXT PRIMARY KEY NOT NULL,
  profile_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_profiles_updated_at ON profiles(updated_at);
