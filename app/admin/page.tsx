import { site } from "@/config/site";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { loadSettings } from "@/lib/load-settings";
import { signOut } from "./actions";
import { ContentTools } from "./content-tools";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

async function Dashboard() {
  const admin = await requireAdmin();
  const settings = await loadSettings();
  return (
    <>
      <p className="text-muted" data-testid="admin-email">Signed in as {admin.email}</p>
      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line p-6 font-mono text-[13px]">
        <dt>Publishing</dt>
        <dd>{settings.publishingEnabled ? "on" : "off"}</dd>
        <dt>Publish mode</dt>
        <dd>{site.autoPublish ? "auto" : settings.publishMode}</dd>
      </dl>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
        <li>
          <Link href="/admin/review" className="text-link">
            Review queue
          </Link>
        </li>
        <li>
          <Link href="/admin/costs" className="text-link">
            AI spending
          </Link>
        </li>
        <li>
          <Link href="/admin/sources" className="text-link">
            Source health
          </Link>
        </li>
        <li>
          <Link href="/admin/groups" className="text-link">
            Story groups
          </Link>
        </li>
      </ul>
      <ContentTools />
      <form action={signOut}>
        <button className="rounded-xl border border-line px-4 py-2 text-sm" type="submit">Sign out</button>
      </form>
    </>
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-16">
      <h1 className="font-display text-3xl font-bold">Admin</h1>
      <Suspense fallback={<p className="text-muted">Checking your sign-in.</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
