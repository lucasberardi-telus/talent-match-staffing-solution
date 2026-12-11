# Database schema

Generated from the migrated SQLite database. Do not edit by hand; see
[README.md](README.md) for the command.

```sql
CREATE TABLE "sf_employee" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sf_id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "profile_desc" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "skills" JSONB NOT NULL,
    "allocation" DECIMAL NOT NULL,
    "billable" BOOLEAN NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "sf_employee_allocation_range" CHECK ("allocation" >= 0 AND "allocation" <= 100),
    CONSTRAINT "sf_employee_skills_is_array" CHECK (json_valid("skills") AND json_type("skills") = 'array')
);
CREATE UNIQUE INDEX "sf_employee_sf_id_key" ON "sf_employee"("sf_id");
```
