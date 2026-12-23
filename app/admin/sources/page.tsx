import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { ago, sortForHealth, STATE_NOTE, type SourceState } from "@/lib/health";
import { loadGroupCounts, loadRuns, loadSources, requestTime } from "@/lib/load-health";

export const metadata: Metadata = { title: "Source health", robots: { index: false, follow: false } };

const TONE: Record<SourceState, string> = {
  healthy: "border-line text-ink",
  failing: "border-primary bg-primary text-paper",
  stale: "border-primary text-primary",
  quiet: "border-line text-muted",
  waiting: "border-line text-muted",
  paused: "border-line text-muted",
};

function runNote(detail: Record<string, unknown>): string {
  if (typeof detail.error === "string") return detail.error;
  if (typeof detail.added === "number") return `${detail.added} new items from ${String(detail.sources ?? "?")} feeds`;
  if (typeof detail.examined === "number") return `${detail.examined} items looked at, ${String(detail.joined ?? 0)} joined a group, ${String(detail.started ?? 0)} new groups`;
  return "";
}

async function Health() {
  await requireAdmin();
  const now = await requestTime();
  const [sources, runs, counts] = await Promise.all([loadSources(), loadRuns(), loadGroupCounts()]);
  if (!sources) return <p className="text-muted">The database is not connected here.</p>;
  const rows = sortForHealth(sources, now);
  const trouble = rows.filter((row) => row.state === "failing" || row.state === "stale").length;
  return (
    <>
      <p className="text-lg" data-testid="health-summary">
        {trouble === 0 ? "Every active source is reading." : `${trouble} source${trouble === 1 ? "" : "s"} need${trouble === 1 ? "s" : ""} a look.`}
        {counts ? ` ${counts.items} items saved, ${counts.ungrouped} waiting to be grouped.` : ""}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <caption className="sr-only">Sources and how each one is doing</caption>
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-4 font-semibold">Source</th>
              <th scope="col" className="py-2 pr-4 font-semibold">State</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Last good read</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Failed in a row</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Items, 24 hr</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Items, 7 days</th>
              <th scope="col" className="py-2 font-semibold">Newest item</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line align-top">
                <th scope="row" className="py-3 pr-4 font-semibold">
                  {row.name}
                  <span className="block text-xs font-normal text-muted">
                    Tier {row.tier}, {row.kind}
                  </span>
                </th>
                <td className="py-3 pr-4">
                  <span className={`inline-block border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${TONE[row.state]}`} title={STATE_NOTE[row.state]}>
                    {row.state}
                  </span>
                </td>
                <td className="py-3 pr-4">{ago(row.lastSuccessAt, now)}</td>
                <td className="py-3 pr-4">{row.failureCount}</td>
                <td className="py-3 pr-4">{row.itemsDay}</td>
                <td className="py-3 pr-4">{row.itemsWeek}</td>
                <td className="py-3">{ago(row.newestItemAt, now)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-[auto_1fr]">
        {(Object.keys(STATE_NOTE) as SourceState[]).map((state) => (
          <div key={state} className="contents">
            <dt className="font-semibold uppercase tracking-wide text-ink">{state}</dt>
            <dd>{STATE_NOTE[state]}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="runs" className="space-y-3">
        <h2 id="runs" className="border-t-4 border-ink pt-3 font-display text-2xl font-bold">
          Latest runs
        </h2>
        {runs.length === 0 ? (
          <p className="text-muted">No runs yet.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {runs.map((run) => (
              <li key={`${run.jobName}-${run.startedAt}`} className="flex flex-wrap gap-x-4 gap-y-1 py-2">
                <span className="w-16 font-semibold">{run.jobName}</span>
                <span className={run.status === "failed" ? "font-semibold text-primary" : ""}>{run.status}</span>
                <span className="text-muted">{ago(run.startedAt, now)}</span>
                <span className="text-muted">{runNote(run.detail)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function SourcesPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-16">
      <p className="text-sm">
        <Link href="/admin" className="text-link">
          Admin
        </Link>
      </p>
      <h1 className="font-display text-4xl font-bold">Source health</h1>
      <Suspense fallback={<p className="text-muted">Checking your sign-in.</p>}>
        <Health />
      </Suspense>
    </main>
  );
}
