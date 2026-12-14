import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { loadPickableProducts } from "@/lib/admin/pickable-products";
import { PageHeader } from "@/components/admin/page-header";
import { CollectionForm } from "@/components/admin/collection-form";

export const metadata: Metadata = { title: "Koleksiyonu Düzenle" };

export default async function EditCollectionPage({ params }: PageProps<"/admin/koleksiyonlar/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: collection }, { data: links }, products] = await Promise.all([
    supabase.from("collections").select("*").eq("id", id).maybeSingle(),
    supabase.from("product_collections").select("product_id").eq("collection_id", id),
    loadPickableProducts(supabase),
  ]);

  if (!collection) notFound();

  return (
    <>
      <PageHeader title={collection.name} back="/admin/koleksiyonlar" />
      <CollectionForm
        key={collection.id}
        collection={collection}
        products={products}
        productIds={(links ?? []).map((l) => l.product_id as string)}
      />
    </>
  );
}
