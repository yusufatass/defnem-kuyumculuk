import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { loadLinkSuggestions } from "@/lib/admin/link-suggestions";
import { PageHeader } from "@/components/admin/page-header";
import { BannerForm } from "@/components/admin/banner-form";

export const metadata: Metadata = { title: "Yeni Banner" };

export default async function NewBannerPage() {
  const { supabase } = await requireAdmin();
  const linkSuggestions = await loadLinkSuggestions(supabase);

  return (
    <>
      <PageHeader title="Yeni Banner" back="/admin/bannerlar" />
      <BannerForm linkSuggestions={linkSuggestions} />
    </>
  );
}
