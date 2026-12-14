import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "Ürünü Düzenle" };

export default async function EditProductPage({ params }: PageProps<"/admin/urunler/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*, product_images(*), product_stones(*)").eq("id", id).maybeSingle(),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  if (!product) notFound();

  return (
    <>
      <PageHeader
        title={product.name}
        back="/admin/urunler"
        action={
          <Link href={`/urun/${product.slug}`} target="_blank" className="admin-btn-ghost">
            <ExternalLink className="h-3.5 w-3.5" /> Sitede Gör
          </Link>
        }
      />
      <ProductForm key={product.id} product={product} categories={categories ?? []} />
    </>
  );
}
