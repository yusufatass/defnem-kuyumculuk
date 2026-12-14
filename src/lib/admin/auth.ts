import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";  
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/public";

/**
 * Oturumdaki kullanıcı admin mi? Değilse /admin/giris'e yönlendirir.
 * Not: Asıl güvenlik RLS'tedir; bu kontrol arayüzü ve Server Action'ları korur.
 */
export async function requireAdmin() {

  await connection(); // Supabase bağlantısının hazır olmasını bekler

  if (!isSupabaseConfigured) redirect("/admin/giris?hata=env");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/giris");

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!admin) redirect("/admin/giris?hata=yetki");

  return { supabase, user };
}
