// Who may enter /admin. The list comes from the ADMIN_EMAILS environment
// variable, comma separated, so no address is ever committed.

export function approvedEmails(raw: string | undefined = process.env.ADMIN_EMAILS): string[] {
  return (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0);
}

export function isApprovedEmail(
  email: string | null | undefined,
  raw: string | undefined = process.env.ADMIN_EMAILS,
): boolean {
  if (!email) return false;
  return approvedEmails(raw).includes(email.trim().toLowerCase());
}
