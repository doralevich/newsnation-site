"use client";

import { useActionState } from "react";
import { requestLink, type LoginState } from "../actions";

const initial: LoginState = { message: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(requestLink, initial);
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm">
        Email address
        <input
          className="rounded-xl border border-line bg-paper px-4 py-3 text-base"
          type="email"
          name="email"
          autoComplete="email"
          required
        />
      </label>
      <button
        className="rounded-xl bg-primary px-4 py-3 font-semibold text-paper disabled:opacity-60"
        type="submit"
        disabled={pending}
      >
        Email me a sign-in link
      </button>
      <p role="status" aria-live="polite" className="min-h-6 text-sm text-muted" data-testid="login-message">
        {state.message}
      </p>
    </form>
  );
}
