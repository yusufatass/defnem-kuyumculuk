import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { loadPickableProducts } from "@/lib/admin/pickable-products";
import { PageHeader } from "@/components/admin/page-header";
import { CollectionForm } from "@/components/admin/collection-form";

export const metadata: Metadata = { title: "Yeni Koleksiyon" };

export default async function NewCollectionPage() {
  const { supabase } = await requireAdmin();
  const products = await loadPickableProducts(supabase);

  return (
    <>
      <PageHeader title="Yeni Koleksiyon" back="/admin/koleksiyonlar" />
      <CollectionForm products={products} />
    </>
  );
}
