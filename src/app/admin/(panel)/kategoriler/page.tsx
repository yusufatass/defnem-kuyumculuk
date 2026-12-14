import type { Metadata } from "next";
import Link from "next/link";
import { CornerDownRight, ExternalLink, FolderTree, Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { ActiveSwitch, DeleteButton, MoveButtons } from "@/components/admin/row-controls";
import { deleteCategory, moveCategory, toggleCategoryActive } from "./actions";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Kategoriler" };

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();

  const [{ data: categories, error }, { data: products }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order").order("name"),
    supabase.from("products").select("category_id"),
  ]);

  const productCount = new Map<string, number>();
  for (const p of products ?? []) {
    if (p.category_id) productCount.set(p.category_id, (productCount.get(p.category_id) ?? 0) + 1);
  }

  const all = (categories ?? []) as Category[];
  const roots = all.filter((c) => !c.parent_id);
  const childrenOf = (id: string) => all.filter((c) => c.parent_id === id);

  return (
    <>
      <PageHeader
        title="Kategoriler"
        description={`${roots.length} üst kategori · ${all.length - roots.length} alt kategori`}
        action={
          <Link href="/admin/kategoriler/yeni" className="admin-btn">
            <Plus className="h-4 w-4" /> Yeni Kategori
          </Link>
        }
      />

      {error && <p className="text-sm text-red-400">Kategoriler yüklenemedi: {error.message}</p>}

      {!error && all.length === 0 && (
        <div className="admin-card flex flex-col items-center py-16 text-center">
          <FolderTree className="h-10 w-10 text-gold/40" strokeWidth={1} />
          <p className="mt-4 text-mist">Henüz kategori yok.</p>
          <Link href="/admin/kategoriler/yeni" className="admin-btn mt-6">İlk kategoriyi ekle</Link>
        </div>
      )}

      {all.length > 0 && (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-coal text-left">
              <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-[11px] [&>th]:font-medium [&>th]:uppercase [&>th]:tracking-[0.12em] [&>th]:text-mist">
                <th className="w-16"></th>
                <th>Kategori</th>
                <th className="text-center">Ürün</th>
                <th className="text-center">Yayında</th>
                <th className="text-center">Sıra</th>
                <th className="w-40"></th>
              </tr>
            </thead>
            <tbody>
              {roots.map((root, i) => {
                const children = childrenOf(root.id);
                return [
                  <Row
                    key={root.id}
                    category={root}
                    products={productCount.get(root.id) ?? 0}
                    childCount={children.length}
                    first={i === 0}
                    last={i === roots.length - 1}
                  />,
                  ...children.map((child, j) => (
                    <Row
                      key={child.id}
                      category={child}
                      products={productCount.get(child.id) ?? 0}
                      childCount={0}
                      first={j === 0}
                      last={j === children.length - 1}
                      nested
                    />
                  )),
                ];
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-xs text-mist">
        Sıralama menüdeki ve anasayfadaki sırayı belirler. Ürünü ya da alt kategorisi olan kategori silinemez; yayından kaldırabilirsiniz.
      </p>
    </>
  );
}

function Row({
  category: c,
  products,
  childCount,
  first,
  last,
  nested = false,
}: {
  category: Category;
  products: number;
  childCount: number;
  first: boolean;
  last: boolean;
  nested?: boolean;
}) {
  const blocked = childCount
    ? `${childCount} alt kategorisi var`
    : products
      ? `${products} ürünü var`
      : undefined;

  return (
    <tr className={`border-t border-line transition hover:bg-coal/60 [&>td]:px-4 [&>td]:py-3 ${nested ? "" : "bg-coal/30"}`}>
      <td>
        <div className={`flex h-10 w-10 items-center justify-center overflow-hidden bg-graphite ${nested ? "ml-4" : ""}`}>
          {c.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.image_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <FolderTree className="h-4 w-4 text-gold/30" strokeWidth={1.2} />
          )}
        </div>
      </td>
      <td>
        <div className={`flex items-center gap-2 ${nested ? "pl-4" : ""}`}>
          {nested && <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-mist/60" />}
          <div>
            <Link
              href={`/admin/kategoriler/${c.id}`}
              className={`hover:text-gold ${nested ? "text-ivory/90" : "font-medium text-ivory"}`}
            >
              {c.name}
            </Link>
            <p className="mt-0.5 text-xs text-mist">/kategori/{c.slug}</p>
          </div>
        </div>
      </td>
      <td className="text-center text-mist">{products || "—"}</td>
      <td className="text-center">
        <ActiveSwitch value={c.is_active} action={toggleCategoryActive.bind(null, c.id)} />
      </td>
      <td className="text-center">
        <MoveButtons action={moveCategory.bind(null, c.id)} first={first} last={last} />
      </td>
      <td>
        <div className="flex justify-end gap-2">
          <Link href={`/kategori/${c.slug}`} target="_blank" className="admin-btn-ghost px-3 py-2" aria-label="Sitede gör">
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link href={`/admin/kategoriler/${c.id}`} className="admin-btn-ghost px-3 py-2" aria-label="Düzenle">
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          <DeleteButton
            action={deleteCategory.bind(null, c.id)}
            confirmText={`"${c.name}" kategorisi kalıcı olarak silinsin mi?`}
            disabledReason={blocked && `Silinemez: ${blocked}`}
          />
        </div>
      </td>
    </tr>
  );
}
