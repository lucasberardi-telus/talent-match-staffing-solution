# Database schema

Generated from the migrated Postgres database with `pg_dump`. Do not edit by
hand; see [README.md](README.md) for the command.

```sql
CREATE TABLE public.sf_employee (
    id uuid NOT NULL,
    sf_id text NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    profile_desc text NOT NULL,
    role text NOT NULL,
    skills text[] NOT NULL,
    allocation numeric(5,2) NOT NULL,
    billable boolean NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    CONSTRAINT sf_employee_allocation_range CHECK (((allocation >= (0)::numeric) AND (allocation <= (100)::numeric)))
);

ALTER TABLE ONLY public.sf_employee
    ADD CONSTRAINT sf_employee_pkey PRIMARY KEY (id);

CREATE UNIQUE INDEX sf_employee_sf_id_key ON public.sf_employee USING btree (sf_id);

```
