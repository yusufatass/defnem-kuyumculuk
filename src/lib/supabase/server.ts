import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Oturum gerektiren yerlerde (admin paneli) kullan: Server Component / Server Action / Route Handler içinde kullan. Her istekte yeni client. */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component'ten çağrıldıysa cookie yazılamaz; oturumu proxy.ts tazeler.
          }
        },
      },
    },
  );
}
