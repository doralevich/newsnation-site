import type { Metadata } from "next";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
      <h1 className="font-display text-3xl font-bold">Sign in</h1>
      <p className="text-muted">Admin access is limited to approved addresses.</p>
      <LoginForm />
    </main>
  );
}
