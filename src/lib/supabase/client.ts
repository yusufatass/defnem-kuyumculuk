import { createBrowserClient } from "@supabase/ssr";

/** Client Component içinde kullan (örn. admin görsel yükleme). */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
