"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { saveCollection } from "@/app/admin/(panel)/koleksiyonlar/actions";
import { ImageUploader } from "./image-uploader";
import { ProductPicker } from "./product-picker";
import { Field, Section, Toggle } from "./form-parts";
import { slugify } from "@/lib/slug";
import type { PickableProduct } from "@/lib/admin/collection-input";
import type { Collection } from "@/lib/types";

interface Props {
  collection?: Collection;
  products: PickableProduct[];
  productIds?: string[];
}

export function CollectionForm({ collection, products, productIds = [] }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [name, setName] = useState(collection?.name ?? "");
  const [slug, setSlug] = useState(collection?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(collection));
  const [description, setDescription] = useState(collection?.description ?? "");
  const [cover, setCover] = useState(collection?.cover_url ?? null);
  const [isActive, setIsActive] = useState(collection?.is_active ?? true);
  const [selected, setSelected] = useState(productIds);

  const touch = () => setSaved(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveCollection({
        id: collection?.id,
        name,
        slug,
        description,
        cover_url: cover,
        is_active: isActive,
        product_ids: selected,
      });
      if (!res.ok) {
        setError(res.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setSaved(true);
      if (!collection) router.push(`/admin/koleksiyonlar/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {error && <p className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-300">{error}</p>}

        <Section title="Temel Bilgiler">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Koleksiyon Adı *">
              <input
                className="admin-input"
                value={name}
                required
                placeholder="Sonsuzluk Koleksiyonu"
                onChange={(e) => {
                  touch();
                  setName(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="URL (slug)" hint={`/koleksiyonlar/${slug || "…"}`}>
              <input
                className="admin-input"
                value={slug}
                onChange={(e) => { touch(); setSlugTouched(true); setSlug(slugify(e.target.value)); }}
              />
            </Field>
          </div>
          <Field label="Açıklama">
            <textarea
              className="admin-input min-h-28"
              value={description}
              onChange={(e) => { touch(); setDescription(e.target.value); }}
              placeholder="Koleksiyonun hikayesi…"
            />
          </Field>
        </Section>

        <Section title={`Ürünler (${selected.length})`}>
          <ProductPicker products={products} selected={selected} onChange={(ids) => { touch(); setSelected(ids); }} />
        </Section>
      </div>

      <div className="space-y-6 xl:sticky xl:top-8 xl:self-start">
        <Section title="Kapak Görseli">
          <ImageUploader
            max={1}
            folder="collections"
            images={cover ? [{ url: cover, alt: "" }] : []}
            onChange={(imgs) => { touch(); setCover(imgs[0]?.url ?? null); }}
          />
        </Section>

        <Section title="Yayın">
          <Toggle label="Sitede yayında" checked={isActive} onChange={(v) => { touch(); setIsActive(v); }} />
        </Section>

        <button type="submit" disabled={pending} className="admin-btn w-full py-3.5">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Kaydediliyor…" : collection ? "Değişiklikleri Kaydet" : "Koleksiyonu Oluştur"}
        </button>
        {saved && <p className="text-center text-sm text-emerald-400">✓ Kaydedildi.</p>}
      </div>
    </form>
  );
}
