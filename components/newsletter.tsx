"use client";

import { useActionState } from "react";
import { subscribe, type SignupState } from "@/app/(site)/actions";

const initial: SignupState = { status: "idle", message: "" };

export function NewsletterForm({ source }: { source: string }) {
  const [state, action, pending] = useActionState(subscribe, initial);
  if (state.status === "ok") {
    return (
      <p role="status" className="rounded-card border border-line bg-paper px-5 py-4 font-medium" data-testid="signup-message">
        {state.message}
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="source" value={source} />
      <div className="hidden" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={`email-${source}`}>
          Email address
        </label>
        <input
          id={`email-${source}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="h-12 w-full rounded-card border border-line bg-paper px-4 text-base placeholder:text-muted sm:max-w-sm"
        />
        <button type="submit" disabled={pending} className="h-12 rounded-card bg-primary px-6 font-semibold text-paper hover:opacity-90 disabled:opacity-60">
          Subscribe
        </button>
      </div>
      <p role="status" aria-live="polite" className="min-h-6 text-sm text-muted" data-testid="signup-message">
        {state.message}
      </p>
    </form>
  );
}
