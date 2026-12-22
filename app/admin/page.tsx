import type { Metadata } from "next";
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
        <dd>{settings.publishMode}</dd>
      </dl>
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
