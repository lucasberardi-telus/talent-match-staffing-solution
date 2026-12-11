# Generated docs

Files here are made by tools. Do not edit by hand.

- [db-schema.md](db-schema.md): the database schema after all migrations.
  Regenerate it after adding a migration. From the repository root, with the
  local Postgres running (`docker compose up -d`). It migrates a scratch
  database, so your development data is not involved:

  ~~~bash
  docker compose exec -T postgres dropdb -U postgres --if-exists tmss_schema
  docker compose exec -T postgres createdb -U postgres tmss_schema
  (cd backend && DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tmss_schema npx prisma migrate deploy)
  { printf '# Database schema\n\nGenerated from the migrated Postgres database with `pg_dump`. Do not edit by\nhand; see [README.md](README.md) for the command.\n\n```sql\n'
    docker compose exec -T postgres pg_dump -U postgres -d tmss_schema --schema-only --no-owner --no-privileges --exclude-table=public._prisma_migrations \
      | grep -v -e '^--' -e '^SET ' -e '^SELECT pg_catalog' -e '^\\restrict' -e '^\\unrestrict' | cat -s | sed '/./,$!d'
    printf '```\n'; } > docs/generated/db-schema.md
  docker compose exec -T postgres dropdb -U postgres tmss_schema
  ~~~

  It reads the real database, not the Prisma schema, so the hand-written
  `CHECK` and `NOT NULL` constraints in the migrations appear too. The `grep`
  drops `pg_dump`'s comments and session settings, which change between
  versions and runs.
