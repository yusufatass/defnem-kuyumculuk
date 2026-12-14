import type { Metadata } from "next";
import Link from "next/link";
import { Gem, Pencil, Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { formatTL } from "@/lib/format";
import { PageHeader } from "@/components/admin/page-header";
import { RowToggle, DeleteProductButton } from "./row-actions";

export const metadata: Metadata = { title: "Ürünler" };

export default async function ProductsPage({ searchParams }: PageProps<"/admin/urunler">) {
  const { supabase } = await requireAdmin();
  const { q: rawQ } = await searchParams;
  const q = (typeof rawQ === "string" ? rawQ : "").trim();

  let query = supabase
    .from("products")
    .select(
      "id, name, sku, price, sale_price, show_price, is_active, is_featured, stock_status, category:categories(name), product_images(url, sort_order)",
    )
    .order("created_at", { ascending: false });

  if (q) {
    // PostgREST filtre sözdizimini bozabilecek karakterleri temizle
    const safe = q.replace(/[,()*%]/g, " ");
    query = query.or(`name.ilike.%${safe}%,sku.ilike.%${safe}%`);
  }

  const { data: products, error } = await query;

  return (
    <>
      <PageHeader
        title="Ürünler"
        description={`${products?.length ?? 0} ürün`}
        action={
          <Link href="/admin/urunler/yeni" className="admin-btn">
            <Plus className="h-4 w-4" /> Yeni Ürün
          </Link>
        }
      />

      <form className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
        <input name="q" defaultValue={q} placeholder="Ürün adı veya kodu ara…" className="admin-input pl-9" />
      </form>

      {error && <p className="text-sm text-red-400">Ürünler yüklenemedi: {error.message}</p>}

      {products && products.length === 0 && (
        <div className="admin-card flex flex-col items-center py-16 text-center">
          <Gem className="h-10 w-10 text-gold/40" strokeWidth={1} />
          <p className="mt-4 text-mist">{q ? "Aramaya uygun ürün yok." : "Henüz ürün eklenmemiş."}</p>
          {!q && <Link href="/admin/urunler/yeni" className="admin-btn mt-6">İlk ürünü ekle</Link>}
        </div>
      )}

      {products && products.length > 0 && (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-coal text-left">
              <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-[11px] [&>th]:font-medium [&>th]:uppercase [&>th]:tracking-[0.12em] [&>th]:text-mist">
                <th className="w-16"></th>
                <th>Ürün</th>
                <th>Kategori</th>
                <th>Fiyat</th>
                <th className="text-center">Yayında</th>
                <th className="text-center">Vitrin</th>
                <th className="w-32"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const cover = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
                const category = Array.isArray(p.category) ? p.category[0] : p.category;
                return (
                  <tr key={p.id} className="border-t border-line transition hover:bg-coal/60 [&>td]:px-4 [&>td]:py-3">
                    <td>
                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden bg-graphite">
                        {cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={cover.url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <Gem className="h-5 w-5 text-gold/30" strokeWidth={1} />
                        )}
                      </div>
                    </td>
                    <td>
                      <Link href={`/admin/urunler/${p.id}`} className="font-medium text-ivory hover:text-gold">
                        {p.name}
                      </Link>
                      {p.sku && <p className="mt-0.5 text-xs text-mist">{p.sku}</p>}
                    </td>
                    <td className="text-mist">{category?.name ?? "—"}</td>
                    <td>
                      {!p.show_price || p.price == null ? (
                        <span className="text-xs text-mist">Gizli</span>
                      ) : p.sale_price ? (
                        <>
                          <span className="text-gold">{formatTL(p.sale_price)}</span>
                          <span className="ml-2 text-xs text-mist line-through">{formatTL(p.price)}</span>
                        </>
                      ) : (
                        <span className="text-gold">{formatTL(p.price)}</span>
                      )}
                    </td>
                    <td className="text-center">
                      <RowToggle id={p.id} field="is_active" value={p.is_active} />
                    </td>
                    <td className="text-center">
                      <RowToggle id={p.id} field="is_featured" value={p.is_featured} />
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/urunler/${p.id}`} className="admin-btn-ghost px-3 py-2" aria-label="Düzenle">
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <DeleteProductButton id={p.id} name={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
