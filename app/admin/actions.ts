"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidateTag } from "next/cache";
import { isApprovedEmail } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { loadSamples, removeSamples } from "@/lib/content/seed";
import { serviceClient, sessionClient } from "@/lib/supabase/server";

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

export type ContentState = { message: string };

// Sample content is for design review on staging. Both actions check the
// caller first, then use the secret key.
async function withService(work: (db: NonNullable<ReturnType<typeof serviceClient>>) => Promise<string>): Promise<ContentState> {
  await requireAdmin();
  const db = serviceClient();
  if (!db) return { message: "The database is not set up on this deployment." };
  try {
    const message = await work(db);
    revalidateTag("content", "max");
    return { message };
  } catch (error) {
    return { message: `That did not work. ${error instanceof Error ? error.message : ""}`.trim() };
  }
}

export async function loadSampleContent(): Promise<ContentState> {
  return withService(async (db) => {
    const { stories } = await loadSamples(db);
    return `Loaded ${stories} sample stories and the starter glossary. Pages update within a few minutes.`;
  });
}

export async function removeSampleContent(): Promise<ContentState> {
  return withService(async (db) => {
    await removeSamples(db);
    return "Sample content removed. Pages update within a few minutes.";
  });
}

export type ReviewState = { message: string };

// Approving publishes a held story. Rejecting closes it. Both check the
// caller first and only ever touch a story that is still waiting.
export async function reviewStory(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  await requireAdmin();
  const db = serviceClient();
  if (!db) return { message: "The database is not set up on this deployment." };
  const id = String(form.get("id") ?? "");
  const decision = String(form.get("decision") ?? "");
  const reviewer = String(form.get("reviewer") ?? "").trim().slice(0, 80);
  if (!/^[0-9a-f-]{36}$/.test(id) || (decision !== "approve" && decision !== "reject")) return { message: "That did not work." };
  const now = new Date().toISOString();
  const change = decision === "approve" ? { status: "published", published_at: now, updated_at: now, reviewed_by: reviewer || null, hold_reason: null } : { status: "rejected", updated_at: now };
  const { data, error } = await db.from("stories").update(change).eq("id", id).eq("status", "held").select("id");
  if (error) return { message: `That did not work. ${error.message}` };
  if (!data || data.length === 0) return { message: "That story is no longer waiting." };
  revalidateTag("content", "max");
  return { message: decision === "approve" ? "Published. Pages update within a few minutes." : "Rejected." };
}
