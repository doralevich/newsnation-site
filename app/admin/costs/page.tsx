import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { usd } from "@/lib/format";
import { ago } from "@/lib/health";
import { requestTime } from "@/lib/load-health";
import { loadCosts } from "@/lib/newsroom/load-admin";

export const metadata: Metadata = { title: "AI spending", robots: { index: false, follow: false } };

// Small amounts need more than two decimals to mean anything.
function fine(amount: number): string {
  return amount > 0 && amount < 1 ? `$${amount.toFixed(3)}` : usd(amount);
}

const STEP: Record<string, string> = { score: "Pick stories", facts: "Pull facts", draft: "Write", check: "Fact check" };

function Meter({ label, spent, cap }: { label: string; spent: number; cap: number }) {
  const share = Math.min(100, Math.round((spent / cap) * 100));
  return (
    <div className="border border-line p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</p>
      <p className="mt-1 font-display text-4xl font-bold">{usd(spent)}</p>
      <p className="text-sm text-muted">
        of a {usd(cap)} cap ({share}%)
      </p>
      <div className="mt-3 h-2 bg-paper-alt" role="img" aria-label={`${share} percent of the cap used`}>
        <div className="h-2 bg-primary" style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}

async function Costs() {
  await requireAdmin();
  const now = await requestTime();
  const report = await loadCosts(now);
  if (!report) return <p className="text-muted">The database is not connected here.</p>;
  const perStory = report.storiesThisMonth > 0 ? report.monthUsd / report.storiesThisMonth : null;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2" data-testid="cost-meters">
        <Meter label="Today" spent={report.dayUsd} cap={site.limits.dailyCostCapUsd} />
        <Meter label="This month" spent={report.monthUsd} cap={site.limits.monthlyCostCapUsd} />
      </div>
      <p className="text-sm text-muted">
        All jobs stop for the day at the daily cap and for the month at the monthly cap. The alert level is {usd(site.limits.monthlyCostAlertUsd)} a month.
        {perStory === null ? "" : ` ${report.storiesThisMonth} stories written this month, at ${fine(perStory)} each on average, counting the cost of picking them.`}
      </p>
      <section aria-labelledby="by-step" className="space-y-3">
        <h2 id="by-step" className="border-t-4 border-ink pt-3 font-display text-2xl font-bold">
          This month by step
        </h2>
        {report.monthBySteps.length === 0 ? (
          <p className="text-muted">Nothing spent yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-2 pr-4 font-semibold">Step</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Model</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Calls</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Tokens in</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Tokens out</th>
                  <th scope="col" className="py-2 font-semibold">Cost</th>
                </tr>
              </thead>
              <tbody>
                {report.monthBySteps.map((row) => (
                  <tr key={`${row.step}-${row.model}`} className="border-b border-line">
                    <th scope="row" className="py-2 pr-4 font-semibold">{STEP[row.step] ?? row.step}</th>
                    <td className="py-2 pr-4">{row.model}</td>
                    <td className="py-2 pr-4">{row.calls}</td>
                    <td className="py-2 pr-4">{row.inputTokens.toLocaleString("en-US")}</td>
                    <td className="py-2 pr-4">{row.outputTokens.toLocaleString("en-US")}</td>
                    <td className="py-2">{fine(row.usd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section aria-labelledby="recent" className="space-y-3">
        <h2 id="recent" className="border-t-4 border-ink pt-3 font-display text-2xl font-bold">
          Latest calls
        </h2>
        {report.recent.length === 0 ? (
          <p className="text-muted">No calls yet.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {report.recent.map((call) => (
              <li key={`${call.at}-${call.step}`} className="flex flex-wrap gap-x-4 gap-y-1 py-2">
                <span className="w-24 font-semibold">{STEP[call.step] ?? call.step}</span>
                <span className="w-16">{fine(call.usd)}</span>
                <span className="text-muted">{ago(call.at, now)}</span>
                <span className="text-muted">
                  {call.inputTokens.toLocaleString("en-US")} in, {call.outputTokens.toLocaleString("en-US")} out
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function CostsPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-16">
      <p className="text-sm">
        <Link href="/admin" className="text-link">
          Admin
        </Link>
      </p>
      <h1 className="font-display text-4xl font-bold">AI spending</h1>
      <Suspense fallback={<p className="text-muted">Checking your sign-in.</p>}>
        <Costs />
      </Suspense>
    </main>
  );
}
