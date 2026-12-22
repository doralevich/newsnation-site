import type { Metadata } from "next";
import { Container, EmptyState, PageHeader, SampleNote } from "@/components/ui";
import { getSnapshot } from "@/lib/content";
import type { Price } from "@/lib/content/types";
import { dayOnly, usd } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const snapshot = await getSnapshot();
  return {
    title: "Price tracker",
    description: "AI plan and usage prices with a change history and the date we last checked each one.",
    alternates: { canonical: "/resources/prices" },
    robots: snapshot.prices.some((p) => p.isSample) ? { index: false, follow: true } : undefined,
  };
}

type Line = { key: string; vendor: string; plan: string; unit: string; history: Price[] };

// Groups price rows into one line per plan, newest price first.
function lines(prices: Price[]): Line[] {
  const map = new Map<string, Line>();
  for (const price of prices) {
    const key = `${price.vendor}|${price.plan}`;
    const line = map.get(key) ?? { key, vendor: price.vendor, plan: price.plan, unit: price.unit, history: [] };
    line.history.push(price);
    map.set(key, line);
  }
  for (const line of map.values()) line.history.sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));
  return [...map.values()];
}

export default async function PricesPage() {
  const { prices } = await getSnapshot();
  const rows = lines(prices);
  return (
    <>
      <PageHeader title="Price tracker" intro="Plan and usage prices, with what changed and when. Each row links to the vendor's own price page." />
      <Container className="space-y-6 py-10">
        {prices.some((p) => p.isSample) ? <SampleNote>These vendors and prices are made up for design work.</SampleNote> : null}
        {rows.length > 0 ? (
          <ul className="space-y-4">
            {rows.map((line) => {
              const [current, ...earlier] = line.history;
              if (!current) return null;
              return (
                <li key={line.key} className="rounded-card border border-line p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <div>
                      <p className="label text-muted">{line.vendor}</p>
                      <h2 className="font-display text-xl font-bold tracking-tight">{line.plan}</h2>
                    </div>
                    <p className="text-right">
                      <span className="font-mono text-2xl font-medium">{usd(current.amountUsd)}</span>
                      <span className="label ml-2 text-muted">{line.unit}</span>
                    </p>
                  </div>
                  <p className="label mt-3 text-muted">
                    From {dayOnly(current.effectiveFrom)}
                    {earlier.map((old) => (
                      <span key={old.effectiveFrom}>
                        {" · "}was {usd(old.amountUsd)} from {dayOnly(old.effectiveFrom)}
                      </span>
                    ))}
                  </p>
                  <p className="label mt-1 text-muted">
                    <span data-testid="last-checked">Last checked {dayOnly(current.lastCheckedAt)}</span>
                    {" · "}
                    <a href={current.sourceUrl} rel="noopener" className="text-primary underline underline-offset-2">
                      Vendor price page
                    </a>
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState>The price tracker is being put together.</EmptyState>
        )}
      </Container>
    </>
  );
}
