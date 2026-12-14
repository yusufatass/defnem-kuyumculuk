import type { Metadata } from "next";
import Link from "next/link";
import { Layers, Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { ActiveSwitch, DeleteButton, MoveButtons } from "@/components/admin/row-controls";
import { deleteCollection, moveCollection, toggleCollectionActive } from "./actions";
import type { Collection } from "@/lib/types";

export const metadata: Metadata = { title: "Koleksiyonlar" };

export default async function CollectionsPage() {
  const { supabase } = await requireAdmin();

  const [{ data, error }, { data: links }] = await Promise.all([
    supabase.from("collections").select("*").order("sort_order").order("name"),
    supabase.from("product_collections").select("collection_id"),
  ]);

  const collections = (data ?? []) as Collection[];
  const productCount = new Map<string, number>();
  for (const l of links ?? []) productCount.set(l.collection_id, (productCount.get(l.collection_id) ?? 0) + 1);

  return (
    <>
      <PageHeader
        title="Koleksiyonlar"
        description={`${collections.length} koleksiyon`}
        action={
          <Link href="/admin/koleksiyonlar/yeni" className="admin-btn">
            <Plus className="h-4 w-4" /> Yeni Koleksiyon
          </Link>
        }
      />

      {error && <p className="text-sm text-red-400">Koleksiyonlar yüklenemedi: {error.message}</p>}

      {!error && collections.length === 0 && (
        <div className="admin-card flex flex-col items-center py-16 text-center">
          <Layers className="h-10 w-10 text-gold/40" strokeWidth={1} />
          <p className="mt-4 text-mist">Henüz koleksiyon yok.</p>
          <p className="mt-1 max-w-sm text-xs text-mist/80">
            Koleksiyonlar, kategoriden bağımsız seçkilerdir: &quot;Sevgililer Günü&quot;, &quot;Gelin Seti&quot;, &quot;Minimal Seri&quot; gibi.
          </p>
          <Link href="/admin/koleksiyonlar/yeni" className="admin-btn mt-6">İlk koleksiyonu oluştur</Link>
        </div>
      )}

      {collections.length > 0 && (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-coal text-left">
              <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-[11px] [&>th]:font-medium [&>th]:uppercase [&>th]:tracking-[0.12em] [&>th]:text-mist">
                <th className="w-20"></th>
                <th>Koleksiyon</th>
                <th className="text-center">Ürün</th>
                <th className="text-center">Yayında</th>
                <th className="text-center">Sıra</th>
                <th className="w-28"></th>
              </tr>
            </thead>
            <tbody>
              {collections.map((c, i) => (
                <tr key={c.id} className="border-t border-line transition hover:bg-coal/60 [&>td]:px-4 [&>td]:py-3">
                  <td>
                    <div className="flex h-12 w-16 items-center justify-center overflow-hidden bg-graphite">
                      {c.cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.cover_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Layers className="h-4 w-4 text-gold/30" strokeWidth={1.2} />
                      )}
                    </div>
                  </td>
                  <td>
                    <Link href={`/admin/koleksiyonlar/${c.id}`} className="font-medium text-ivory hover:text-gold">
                      {c.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-mist">/koleksiyonlar/{c.slug}</p>
                  </td>
                  <td className="text-center text-mist">{productCount.get(c.id) ?? "—"}</td>
                  <td className="text-center">
                    <ActiveSwitch value={c.is_active} action={toggleCollectionActive.bind(null, c.id)} />
                  </td>
                  <td className="text-center">
                    <MoveButtons action={moveCollection.bind(null, c.id)} first={i === 0} last={i === collections.length - 1} />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/koleksiyonlar/${c.id}`} className="admin-btn-ghost px-3 py-2" aria-label="Düzenle">
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <DeleteButton
                        action={deleteCollection.bind(null, c.id)}
                        confirmText={`"${c.name}" koleksiyonu silinsin mi? İçindeki ürünler silinmez, yalnızca koleksiyondan çıkar.`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
