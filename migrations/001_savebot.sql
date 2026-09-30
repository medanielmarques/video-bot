CREATE TABLE IF NOT EXISTS phone_links (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  phone_number varchar(20) NOT NULL UNIQUE,
  code_hash text,
  code_expires_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS webhook_messages (
  message_id text PRIMARY KEY,
  sender varchar(20) NOT NULL,
  status text NOT NULL CHECK (status IN ('processing', 'done', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS webhook_one_active_per_sender
  ON webhook_messages (sender) WHERE status = 'processing';
