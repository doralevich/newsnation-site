import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isApprovedEmail } from "@/lib/admin";
import { sessionClient } from "@/lib/supabase/server";

// The link in the sign-in email lands here. The session is kept only if the
// address is on the approved list.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const login = new URL("/admin/login", url.origin);
  const supabase = await sessionClient();
  if (!supabase) return NextResponse.redirect(login);

  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");

  const result = tokenHash && type
    ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    : code
      ? await supabase.auth.exchangeCodeForSession(code)
      : null;

  const email = result?.data.user?.email;
  if (!result || result.error || !isApprovedEmail(email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(login);
  }
  return NextResponse.redirect(new URL("/admin", url.origin));
}
