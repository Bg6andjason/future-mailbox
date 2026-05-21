CREATE TABLE IF NOT EXISTS letters (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  title VARCHAR(150) NOT NULL,
  content TEXT NOT NULL,
  deliver_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL,
  CONSTRAINT chk_letters_status
    CHECK (status IN ('pending', 'delivered', 'cancelled')),
  CONSTRAINT fk_letters_user_id
    FOREIGN KEY (user_id)
    REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_letters_user_id ON letters (user_id);
CREATE INDEX IF NOT EXISTS idx_letters_status_deliver_at ON letters (status, deliver_at);
CREATE INDEX IF NOT EXISTS idx_letters_deleted_at ON letters (deleted_at);

DROP TRIGGER IF EXISTS trg_letters_set_updated_at ON letters;
CREATE TRIGGER trg_letters_set_updated_at
BEFORE UPDATE ON letters
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
