"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { saveCategory } from "@/app/admin/(panel)/kategoriler/actions";
import { ImageUploader } from "./image-uploader";
import { Field, Section, Toggle } from "./form-parts";
import { slugify } from "@/lib/slug";
import type { Category } from "@/lib/types";

interface Props {
  category?: Category;
  /** Üst kategori olarak seçilebilecekler (yalnızca üst seviye, kendisi hariç) */
  roots: Category[];
  /** Düzenlenen kategorinin alt kategorisi var mı? Varsa başka bir kategorinin altına taşınamaz. */
  hasChildren?: boolean;
}

export function CategoryForm({ category, roots, hasChildren = false }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [parentId, setParentId] = useState(category?.parent_id ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [image, setImage] = useState(category?.image_url ?? null);
  const [isActive, setIsActive] = useState(category?.is_active ?? true);

  /** Alt kategoride slug'a üst kategori öneki eklenir: "pirlanta-yuzuk" */
  const autoSlug = (n: string, pid: string) => {
    const parent = roots.find((r) => r.id === pid);
    return slugify(parent ? `${parent.slug}-${n}` : n);
  };

  const touch = () => setSaved(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveCategory({
        id: category?.id,
        name,
        slug,
        parent_id: parentId,
        description,
        image_url: image,
        is_active: isActive,
      });
      if (!res.ok) return setError(res.error);
      setSaved(true);
      if (!category) router.push(`/admin/kategoriler/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {error && <p className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-300">{error}</p>}

        <Section title="Temel Bilgiler">
          <Field label="Kategori Adı *">
            <input
              className="admin-input"
              value={name}
              required
              placeholder="Tesbih"
              onChange={(e) => {
                touch();
                setName(e.target.value);
                if (!slugTouched) setSlug(autoSlug(e.target.value, parentId));
              }}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Üst Kategori" hint={hasChildren ? "Alt kategorileri olduğu için üst seviyede kalmalı." : "Boş bırakılırsa ana menüde üst kategori olur."}>
              <select
                className="admin-input"
                value={parentId}
                disabled={hasChildren}
                onChange={(e) => {
                  touch();
                  setParentId(e.target.value);
                  if (!slugTouched) setSlug(autoSlug(name, e.target.value));
                }}
              >
                <option value="">— Yok (üst kategori) —</option>
                {roots.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </Field>

            <Field label="URL (slug)" hint={`/kategori/${slug || "…"}`}>
              <input
                className="admin-input"
                value={slug}
                onChange={(e) => {
                  touch();
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
              />
            </Field>
          </div>

          <Field label="Açıklama" hint="Kategori sayfasında başlığın altında görünür.">
            <textarea
              className="admin-input min-h-28"
              value={description}
              onChange={(e) => { touch(); setDescription(e.target.value); }}
            />
          </Field>
        </Section>

        <Section title="Görsel">
          <ImageUploader
            max={1}
            folder="categories"
            images={image ? [{ url: image, alt: "" }] : []}
            onChange={(imgs) => { touch(); setImage(imgs[0]?.url ?? null); }}
          />
          <p className="text-xs text-mist">Anasayfadaki kategori kutucuğunda kullanılır. Yatay bir görsel önerilir.</p>
        </Section>
      </div>

      <div className="space-y-6 xl:sticky xl:top-8 xl:self-start">
        <Section title="Yayın">
          <Toggle label="Sitede yayında" checked={isActive} onChange={(v) => { touch(); setIsActive(v); }} />
          {!isActive && (
            <p className="text-xs text-mist">
              Kategori menüden ve sitede gizlenir; alt kategorileri de görünmez. Ürünler silinmez.
            </p>
          )}
        </Section>

        <button type="submit" disabled={pending} className="admin-btn w-full py-3.5">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Kaydediliyor…" : category ? "Değişiklikleri Kaydet" : "Kategoriyi Oluştur"}
        </button>
        {saved && <p className="text-center text-sm text-emerald-400">✓ Kaydedildi, site güncellendi.</p>}
      </div>
    </form>
  );
}
