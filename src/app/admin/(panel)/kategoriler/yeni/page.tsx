import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryForm } from "@/components/admin/category-form";

export const metadata: Metadata = { title: "Yeni Kategori" };

export default async function NewCategoryPage() {
  const { supabase } = await requireAdmin();
  const { data: roots } = await supabase
    .from("categories")
    .select("*")
    .is("parent_id", null)
    .order("sort_order");

  return (
    <>
      <PageHeader title="Yeni Kategori" back="/admin/kategoriler" />
      <CategoryForm roots={roots ?? []} />
    </>
  );
}
