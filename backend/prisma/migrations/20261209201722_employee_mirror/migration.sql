-- Salesforce mirror table for employees. Written only by the sync worker.
-- Field sources in Salesforce are unverified guesses until the Connected App
-- is approved.

-- CreateTable
-- The two CHECK constraints were added by hand; Prisma cannot express them.
-- SQLite does not allow subqueries in CHECK, so the element type of skills
-- (strings) is not checked here; the sync worker must validate it.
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

-- CreateIndex
CREATE UNIQUE INDEX "sf_employee_sf_id_key" ON "sf_employee"("sf_id");
