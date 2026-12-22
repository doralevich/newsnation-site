"use client";

import { useActionState } from "react";
import { loadSampleContent, removeSampleContent, type ContentState } from "./actions";

const initial: ContentState = { message: "" };

export function ContentTools() {
  const [loaded, load, loading] = useActionState(loadSampleContent, initial);
  const [removed, remove, removing] = useActionState(removeSampleContent, initial);
  return (
    <section className="space-y-3 rounded-xl border border-line p-6">
      <h2 className="font-display text-xl font-bold">Sample content</h2>
      <p className="text-sm text-muted">
        Twenty made-up stories for judging the design. Each is marked SAMPLE and hidden from search engines. Remove them before launch.
      </p>
      <div className="flex flex-wrap gap-3">
        <form action={load}>
          <button type="submit" disabled={loading} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-paper disabled:opacity-60">
            Load sample content
          </button>
        </form>
        <form action={remove}>
          <button type="submit" disabled={removing} className="rounded-xl border border-line px-4 py-2 text-sm disabled:opacity-60">
            Remove sample content
          </button>
        </form>
      </div>
      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted" data-testid="content-message">
        {loaded.message || removed.message}
      </p>
    </section>
  );
}
