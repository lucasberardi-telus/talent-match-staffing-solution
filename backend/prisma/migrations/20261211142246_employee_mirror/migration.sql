-- Salesforce mirror table for employees. Written only by the sync worker.
-- Field sources in Salesforce are unverified guesses until the Connected App
-- is approved.

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
-- Added by hand, because Prisma cannot express them: the allocation CHECK,
-- and NOT NULL on skills (Prisma leaves list columns nullable; an employee
-- with no skills has an empty array).
CREATE TABLE "sf_employee" (
    "id" UUID NOT NULL,
    "sf_id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "profile_desc" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "skills" TEXT[] NOT NULL,
    "allocation" DECIMAL(5,2) NOT NULL,
    "billable" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sf_employee_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "sf_employee_allocation_range" CHECK ("allocation" BETWEEN 0 AND 100)
);

-- CreateIndex
CREATE UNIQUE INDEX "sf_employee_sf_id_key" ON "sf_employee"("sf_id");
