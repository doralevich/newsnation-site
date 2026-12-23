"use client";

import { useActionState } from "react";
import { reviewStory, type ReviewState } from "../actions";

const initial: ReviewState = { message: "" };

export function ReviewForm({ id }: { id: string }) {
  const [state, act, busy] = useActionState(reviewStory, initial);
  if (state.message && !state.message.startsWith("That")) {
    return (
      <p role="status" className="font-semibold">
        {state.message}
      </p>
    );
  }
  return (
    <form action={act} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="id" value={id} />
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted">Your name, for the &quot;Reviewed by&quot; line (optional)</span>
        <input name="reviewer" autoComplete="name" className="min-h-11 w-64 border border-line bg-paper px-3" />
      </label>
      <button type="submit" name="decision" value="approve" disabled={busy} className="min-h-11 bg-primary px-5 text-sm font-semibold text-paper disabled:opacity-60">
        Approve and publish
      </button>
      <button type="submit" name="decision" value="reject" disabled={busy} className="min-h-11 border border-ink px-5 text-sm font-semibold disabled:opacity-60">
        Reject
      </button>
      <p role="status" aria-live="polite" className="w-full text-sm text-primary">
        {state.message}
      </p>
    </form>
  );
}
