import { connection } from "next/server";
import { Suspense } from "react";
import { BenchTable } from "@/components/bench/BenchTable";
import { getBench, type Bench } from "@/lib/api";

const dateTime = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

export default function BenchPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-4 px-4 py-8 sm:px-6">
      <h1 className="h4">Bench</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading the bench…</p>}>
        <BenchContent />
      </Suspense>
    </main>
  );
}

// Rendered on the server for every request: the HTML arrives with the rows.
async function BenchContent() {
  await connection();
  let bench: Bench;
  try {
    bench = await getBench();
  } catch {
    return (
      <p role="alert" className="text-destructive">
        Couldn’t load the bench. Try again in a moment.
      </p>
    );
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {bench.lastUpdated
          ? `Last updated ${dateTime.format(new Date(bench.lastUpdated))}.`
          : "No data yet."}{" "}
        Sample data, not real employees.
      </p>
      {bench.employees.length > 0 ? (
        <BenchTable employees={bench.employees} />
      ) : (
        <p>No employees on the bench.</p>
      )}
    </>
  );
}
