import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { loadLinkSuggestions } from "@/lib/admin/link-suggestions";
import { PageHeader } from "@/components/admin/page-header";
import { BannerForm } from "@/components/admin/banner-form";

export const metadata: Metadata = { title: "Banner'ı Düzenle" };

export default async function EditBannerPage({ params }: PageProps<"/admin/bannerlar/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: banner }, linkSuggestions] = await Promise.all([
    supabase.from("banners").select("*").eq("id", id).maybeSingle(),
    loadLinkSuggestions(supabase),
  ]);

  if (!banner) notFound();

  return (
    <>
      <PageHeader title={banner.title || "Başlıksız Banner"} back="/admin/bannerlar" />
      <BannerForm key={banner.id} banner={banner} linkSuggestions={linkSuggestions} />
    </>
  );
}
