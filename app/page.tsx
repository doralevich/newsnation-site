import { site } from "@/config/site";

// Phase 1 placeholder. The real home page arrives in phase 2.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="font-mono text-[13px] uppercase tracking-widest text-muted">Staging build</p>
      <h1 className="font-display text-4xl font-bold tracking-tight" data-testid="brand">
        {site.name}
      </h1>
      <p className="text-muted">{site.tagline}</p>
      <footer className="mt-8 border-t border-line pt-6 text-sm text-muted">
        <p data-testid="ownership">{site.statements.ownership}</p>
        <p className="mt-2" data-testid="independence">{site.statements.independence}</p>
      </footer>
    </main>
  );
}
