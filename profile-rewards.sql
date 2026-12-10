CREATE TABLE IF NOT EXISTS brasa_rewards (
  profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  class_spent INTEGER NOT NULL DEFAULT 0 CHECK (class_spent IN (0, 1)),
  replacement_avatar TEXT,
  supporter INTEGER NOT NULL DEFAULT 0 CHECK (supporter IN (0, 1)),
  listed INTEGER NOT NULL DEFAULT 0 CHECK (listed IN (0, 1)),
  support_source TEXT CHECK (support_source IN ('pix', 'ebook')),
  confirmed_at INTEGER
);

CREATE TRIGGER IF NOT EXISTS brasa_apply_class_change
AFTER UPDATE OF class_spent ON brasa_rewards
WHEN OLD.class_spent = 0 AND NEW.class_spent = 1
BEGIN
  UPDATE profiles SET avatar = NEW.replacement_avatar WHERE id = NEW.profile_id;
END;
