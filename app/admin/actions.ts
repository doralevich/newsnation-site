"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isApprovedEmail } from "@/lib/admin";
import { sessionClient } from "@/lib/supabase/server";

export type LoginState = { message: string };

// The same message whether or not the address is approved, so the form
// cannot be used to find out who has access.
const SENT = "If that address is approved, a sign-in link is on its way.";

export async function requestLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!email) return { message: "Enter your email address." };
  if (!isApprovedEmail(email)) return { message: SENT };

  const supabase = await sessionClient();
  if (!supabase) return { message: "Sign-in is not set up on this deployment yet." };

  const origin = (await headers()).get("origin") ?? "";
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { message: "The sign-in link could not be sent. Try again in a minute." };
  return { message: SENT };
}

export async function signOut(): Promise<void> {
  const supabase = await sessionClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}
