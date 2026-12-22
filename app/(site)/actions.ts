"use server";

import { site } from "@/config/site";
import { addSubscriber } from "@/lib/subscribers";

export type SignupState = { status: "idle" | "ok" | "error"; message: string };

export async function subscribe(_previous: SignupState, form: FormData): Promise<SignupState> {
  // A hidden field that people leave empty and simple bots fill in.
  if (String(form.get("company") ?? "") !== "") return { status: "ok", message: site.newsletter.confirm };
  const result = await addSubscriber(String(form.get("email") ?? ""), String(form.get("source") ?? "site"));
  if (result === "invalid") return { status: "error", message: "That does not look like an email address. Please check it." };
  if (result === "failed") return { status: "error", message: "Something went wrong on our side. Please try again." };
  return { status: "ok", message: site.newsletter.confirm };
}
