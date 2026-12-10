ALTER TABLE profiles ADD COLUMN outfit TEXT NOT NULL DEFAULT 'padrao'
  CHECK (outfit IN ('padrao', 'guardiao', 'crepusculo'));
