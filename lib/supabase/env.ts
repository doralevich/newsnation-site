export type SupabaseEnv = { url: string; publishableKey: string };

export function supabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}

// The secret key, or null when it is missing or is not a secret key. A
// publishable key saved in its place would read as the public and see nothing.
export function secretKey(): string | null {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key || key.startsWith("sb_publishable_") || key === process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return null;
  return key;
}
