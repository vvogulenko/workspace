CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_email_normalized CHECK (email <> '' AND email = lower(btrim(email))),
    CONSTRAINT users_password_hash_not_empty CHECK (btrim(password_hash) <> ''),
    CONSTRAINT users_full_name_not_empty CHECK (btrim(full_name) <> ''),
    CONSTRAINT users_role_valid CHECK (role IN ('ADMIN', 'MANAGER', 'EMPLOYEE')),
    CONSTRAINT users_status_valid CHECK (status IN ('ACTIVE', 'DISABLED'))
);

GRANT SELECT ON TABLE users TO ${app_role};
