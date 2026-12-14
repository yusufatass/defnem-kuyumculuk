import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryForm } from "@/components/admin/category-form";

export const metadata: Metadata = { title: "Kategoriyi Düzenle" };

export default async function EditCategoryPage({ params }: PageProps<"/admin/kategoriler/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: category }, { data: roots }, { count: childCount }] = await Promise.all([
    supabase.from("categories").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("*").is("parent_id", null).neq("id", id).order("sort_order"),
    supabase.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id),
  ]);

  if (!category) notFound();

  return (
    <>
      <PageHeader
        title={category.name}
        back="/admin/kategoriler"
        action={
          <Link href={`/kategori/${category.slug}`} target="_blank" className="admin-btn-ghost">
            <ExternalLink className="h-3.5 w-3.5" /> Sitede Gör
          </Link>
        }
      />
      <CategoryForm key={category.id} category={category} roots={roots ?? []} hasChildren={Boolean(childCount)} />
    </>
  );
}
