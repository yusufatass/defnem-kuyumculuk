import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Site Ayarları" };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("settings").select("*").eq("id", 1).single();

  return (
    <>
      <PageHeader title="Site Ayarları" description="İletişim bilgileri header, footer ve WhatsApp butonlarında kullanılır." />
      <SettingsForm settings={data ?? {}} />
    </>
  );
}
