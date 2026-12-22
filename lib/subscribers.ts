import "server-only";
import { serviceClient } from "@/lib/supabase/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validEmail(value: string): boolean {
  return value.length <= 254 && EMAIL.test(value);
}

// With no database, signups are held in memory. That only happens in local
// work, tests and preview builds.
const memory = new Set<string>();

export type SignupResult = "ok" | "invalid" | "failed";

// Signups are stored here until the email service is connected in phase 5.
// A repeat signup is accepted quietly, so the form never reveals who is on the list.
export async function addSubscriber(rawEmail: string, source: string): Promise<SignupResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!validEmail(email)) return "invalid";
  const db = serviceClient();
  if (!db) {
    memory.add(email);
    return "ok";
  }
  const { error } = await db.from("subscribers").upsert({ email, source }, { onConflict: "email", ignoreDuplicates: true });
  return error ? "failed" : "ok";
}
