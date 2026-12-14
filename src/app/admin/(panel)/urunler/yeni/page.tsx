import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "Yeni Ürün" };

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  return (
    <>
      <PageHeader title="Yeni Ürün" back="/admin/urunler" />
      <ProductForm categories={categories ?? []} />
    </>
  );
}
