# Generated docs

Files here are made by tools. Do not edit by hand.

- [db-schema.md](db-schema.md): the database schema after all migrations.
  Regenerate it after adding a migration. From `backend/`, with the `sqlite3`
  command-line tool installed:

  ~~~bash
  rm -f /tmp/tmss-schema.db
  DATABASE_URL=file:/tmp/tmss-schema.db npx prisma migrate deploy
  { printf '# Database schema\n\nGenerated from the migrated SQLite database. Do not edit by hand; see\n[README.md](README.md) for the command.\n\n```sql\n'
    sqlite3 /tmp/tmss-schema.db "SELECT sql || ';' FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE '\_prisma%' ESCAPE '\' ORDER BY tbl_name, type DESC, name;"
    printf '```\n'; } > ../docs/generated/db-schema.md
  ~~~

  It reads the real database, not the Prisma schema, so the hand-written
  `CHECK` constraints in the migrations appear too.
