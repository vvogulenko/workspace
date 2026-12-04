#!/bin/sh
# Initialize the runtime and Flyway roles when PostgreSQL creates a fresh volume.
(
  set -eu

  : "${POSTGRES_APP_USER:?Set POSTGRES_APP_USER}"
  : "${POSTGRES_APP_PASSWORD:?Set POSTGRES_APP_PASSWORD}"
  : "${POSTGRES_MIGRATION_USER:?Set POSTGRES_MIGRATION_USER}"
  : "${POSTGRES_MIGRATION_PASSWORD:?Set POSTGRES_MIGRATION_PASSWORD}"

  # Check that role names and passwords are distinct before issuing any SQL.
  if [ "$POSTGRES_USER" = "$POSTGRES_APP_USER" ] ||
      [ "$POSTGRES_USER" = "$POSTGRES_MIGRATION_USER" ] ||
      [ "$POSTGRES_APP_USER" = "$POSTGRES_MIGRATION_USER" ]; then
    printf '%s\n' 'PostgreSQL bootstrap, application and migration role names must be distinct.' >&2
    exit 1
  fi

  if [ "$POSTGRES_PASSWORD" = "$POSTGRES_APP_PASSWORD" ] ||
      [ "$POSTGRES_PASSWORD" = "$POSTGRES_MIGRATION_PASSWORD" ] ||
      [ "$POSTGRES_APP_PASSWORD" = "$POSTGRES_MIGRATION_PASSWORD" ]; then
    printf '%s\n' 'PostgreSQL bootstrap, application and migration passwords must be distinct.' >&2
    exit 1
  fi

  # Let psql quote credentials as identifiers or literals. Use one transaction.
  PGPASSWORD=$POSTGRES_PASSWORD psql -X --set=ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv database POSTGRES_DB
\getenv app_user POSTGRES_APP_USER
\getenv app_password POSTGRES_APP_PASSWORD
\getenv migration_user POSTGRES_MIGRATION_USER
\getenv migration_password POSTGRES_MIGRATION_PASSWORD

BEGIN;
CREATE ROLE :"app_user" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD :'app_password';
CREATE ROLE :"migration_user" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD :'migration_password';

-- Revoke the shared PUBLIC privileges. The app can use the schema and the migration
-- role can create objects. Each migration grants access to the tables it creates.
REVOKE CREATE, TEMPORARY ON DATABASE :"database" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"database" TO :"app_user", :"migration_user";
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO :"app_user";
GRANT USAGE, CREATE ON SCHEMA public TO :"migration_user";

COMMIT;
SQL
)
