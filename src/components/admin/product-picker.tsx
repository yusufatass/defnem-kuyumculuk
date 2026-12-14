"use client";

import { useMemo, useState } from "react";
import { Gem, Plus, Search, X } from "lucide-react";
import type { PickableProduct } from "@/lib/admin/collection-input";

const MAX_RESULTS = 30;
const norm = (s: string) => s.toLocaleLowerCase("tr-TR").trim();

/** Ürün adı veya koduna göre arayıp seçme; seçilenler üstte liste halinde. */
export function ProductPicker({
  products,
  selected,
  onChange,
}: {
  products: PickableProduct[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const results = useMemo(() => {
    const q = norm(query);
    const chosen = new Set(selected);
    return products
      .filter((p) => !chosen.has(p.id))
      .filter((p) => !q || norm(p.name).includes(q) || norm(p.sku ?? "").includes(q))
      .slice(0, MAX_RESULTS);
  }, [products, query, selected]);

  const add = (id: string) => onChange([...selected, id]);
  const remove = (id: string) => onChange(selected.filter((s) => s !== id));

  return (
    <div className="space-y-5">
      {/* Seçilenler */}
      {selected.length === 0 ? (
        <p className="text-sm text-mist">Henüz ürün seçilmedi. Aşağıdan arayıp ekleyin.</p>
      ) : (
        <ul className="divide-y divide-line border border-line">
          {selected.map((id) => {
            const p = byId.get(id);
            if (!p) return null;
            return (
              <li key={id} className="flex items-center gap-3 px-3 py-2">
                <Thumb url={p.cover} />
                <ProductLabel product={p} />
                <button
                  type="button"
                  onClick={() => remove(id)}
                  aria-label={`${p.name} ürününü çıkar`}
                  className="p-1.5 text-mist transition hover:text-red-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Arama */}
      <div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Enter formu göndermesin; tek sonuç varsa onu eklesin
              if (e.key === "Enter") {
                e.preventDefault();
                if (results.length === 1) add(results[0].id);
              }
            }}
            placeholder="Ürün adı veya kodu ara…"
            aria-label="Ürün ara"
            className="admin-input pl-9"
          />
        </div>

        <ul className="mt-2 max-h-80 overflow-y-auto border border-line">
          {results.length === 0 ? (
            <li className="px-3 py-4 text-center text-sm text-mist">
              {products.length === selected.length ? "Tüm ürünler eklendi." : "Aramaya uygun ürün yok."}
            </li>
          ) : (
            results.map((p) => (
              <li key={p.id} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  onClick={() => add(p.id)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left transition hover:bg-graphite"
                >
                  <Thumb url={p.cover} />
                  <ProductLabel product={p} />
                  <Plus className="h-4 w-4 text-gold" />
                </button>
              </li>
            ))
          )}
        </ul>
        {!query && products.length - selected.length > MAX_RESULTS && (
          <p className="mt-2 text-xs text-mist">İlk {MAX_RESULTS} ürün gösteriliyor; daraltmak için arayın.</p>
        )}
      </div>
    </div>
  );
}

function Thumb({ url }: { url: string | null }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden bg-graphite">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : (
        <Gem className="h-4 w-4 text-gold/30" strokeWidth={1} />
      )}
    </span>
  );
}

function ProductLabel({ product: p }: { product: PickableProduct }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm text-ivory">{p.name}</span>
      <span className="block text-xs text-mist">
        {p.sku ?? "Kodsuz"}
        {!p.is_active && <span className="ml-2 text-amber-400/80">· Yayında değil</span>}
      </span>
    </span>
  );
}
