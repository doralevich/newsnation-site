import "server-only";
import { redirect } from "next/navigation";
import { isApprovedEmail } from "@/lib/admin";
import { sessionClient } from "@/lib/supabase/server";

export type Admin = { email: string };

// Returns the signed-in admin, or sends the visitor to the login page.
export async function requireAdmin(): Promise<Admin> {
  const supabase = await sessionClient();
  if (!supabase) redirect("/admin/login");
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  if (!email || !isApprovedEmail(email)) redirect("/admin/login");
  return { email };
}
