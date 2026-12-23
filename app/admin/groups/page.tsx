import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { shortDate } from "@/lib/format";
import { sharedGroups } from "@/lib/health";
import { loadGroupCounts, loadGroupedItems, requestTime } from "@/lib/load-health";

export const metadata: Metadata = { title: "Story groups", robots: { index: false, follow: false } };

async function Groups() {
  await requireAdmin();
  const [items, counts] = await Promise.all([loadGroupedItems(await requestTime()), loadGroupCounts()]);
  if (!items) return <p className="text-muted">The database is not connected here.</p>;
  const groups = sharedGroups(items, 50);
  return (
    <>
      <p className="text-lg" data-testid="group-summary">
        {groups.length === 0 ? "No groups with two or more items yet." : `${groups.length} group${groups.length === 1 ? "" : "s"} with two or more items from the past two weeks.`}
        {counts ? ` ${counts.ungrouped} items are waiting to be grouped.` : ""}
      </p>
      <p className="text-sm text-muted">Each group should be about one event. A group is wrong when its headlines are about different things.</p>
      <ol className="space-y-6">
        {groups.map((group, index) => (
          <li key={group.id} className="border-t-2 border-ink pt-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">
              Group {index + 1}, {group.items.length} items
            </p>
            <ul className="mt-2 space-y-2">
              {group.items.map((item) => (
                <li key={item.url}>
                  <a href={item.url} rel="noopener noreferrer" target="_blank" className="font-semibold hover:text-primary">
                    {item.headline}
                  </a>
                  <span className="block text-sm text-muted">
                    {item.source}, {shortDate(item.publishedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function GroupsPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-16">
      <p className="text-sm">
        <Link href="/admin" className="text-link">
          Admin
        </Link>
      </p>
      <h1 className="font-display text-4xl font-bold">Story groups</h1>
      <Suspense fallback={<p className="text-muted">Checking your sign-in.</p>}>
        <Groups />
      </Suspense>
    </main>
  );
}
