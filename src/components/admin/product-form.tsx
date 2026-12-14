"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveProduct } from "@/app/admin/(panel)/urunler/actions";
import { ImageUploader, type UploadedImage } from "./image-uploader";
import { slugify } from "@/lib/slug";
import type { ProductInput } from "@/lib/admin/product-input";
import type { Category, MetalColor, MetalType, Product, StockStatus } from "@/lib/types";

/* Form state: sayısal alanlar input'ta string tutulur, kayıtta sayıya çevrilir */
interface StoneRow {
  key: string;
  stone_type: string;
  count: string;
  carat: string;
  color: string;
  clarity: string;
  shape: string;
}

interface FormState {
  name: string;
  slug: string;
  slugTouched: boolean;
  sku: string;
  category_id: string;
  description: string;
  metal: MetalType;
  ayar: string;
  color: MetalColor | "";
  gram: string;
  price: string;
  sale_price: string;
  show_price: boolean;
  sizes: string;
  stock_status: StockStatus;
  is_new: boolean;
  is_featured: boolean;
  is_active: boolean;
}

const str = (v: number | null | undefined) => (v == null ? "" : String(v));
const num = (v: string) => {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
let keySeq = 0;
const newKey = () => `s${++keySeq}`;

interface Props {
  product?: Product;
  categories: Category[];
}

export function ProductForm({ product, categories }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [f, setF] = useState<FormState>({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    slugTouched: Boolean(product),
    sku: product?.sku ?? "",
    category_id: product?.category_id ?? "",
    description: product?.description ?? "",
    metal: product?.metal ?? "altin",
    ayar: str(product?.ayar ?? 14),
    color: product?.color ?? "sari",
    gram: str(product?.gram),
    price: str(product?.price),
    sale_price: str(product?.sale_price),
    show_price: product?.show_price ?? true,
    sizes: (product?.sizes ?? []).join(", "),
    stock_status: product?.stock_status ?? "stokta",
    is_new: product?.is_new ?? true,
    is_featured: product?.is_featured ?? false,
    is_active: product?.is_active ?? true,
  });

  const [images, setImages] = useState<UploadedImage[]>(
    [...(product?.product_images ?? [])]
      .sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order)
      .map((i) => ({ url: i.url, alt: i.alt ?? "" })),
  );

  const [stones, setStones] = useState<StoneRow[]>(
    (product?.product_stones ?? []).map((s) => ({
      key: newKey(),
      stone_type: s.stone_type,
      count: str(s.count),
      carat: str(s.carat),
      color: s.color ?? "",
      clarity: s.clarity ?? "",
      shape: s.shape ?? "",
    })),
  );

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setSaved(false);
    setF((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "name" && !prev.slugTouched) next.slug = slugify(String(value));
      return next;
    });
  };

  const setStone = (key: string, field: keyof Omit<StoneRow, "key">, value: string) =>
    setStones((rows) => rows.map((r) => (r.key === key ? { ...r, [field]: value } : r)));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const input: ProductInput = {
      id: product?.id,
      name: f.name,
      slug: f.slug,
      sku: f.sku,
      category_id: f.category_id,
      description: f.description,
      metal: f.metal,
      ayar: f.ayar ? Number(f.ayar) : null,
      color: f.color || null,
      gram: num(f.gram),
      price: num(f.price),
      sale_price: num(f.sale_price),
      show_price: f.show_price,
      sizes: f.sizes,
      stock_status: f.stock_status,
      is_new: f.is_new,
      is_featured: f.is_featured,
      is_active: f.is_active,
      images,
      stones: stones.map((s) => ({
        stone_type: s.stone_type,
        count: num(s.count),
        carat: num(s.carat),
        color: s.color,
        clarity: s.clarity,
        shape: s.shape,
      })),
    };

    startTransition(async () => {
      const res = await saveProduct(input);
      if (!res.ok) {
        setError(res.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setSaved(true);
      if (!product) router.push(`/admin/urunler/${res.id}`);
      else router.refresh();
    });
  }

  const roots = categories.filter((c) => !c.parent_id);

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      {/* ---------------- Sol sütun ---------------- */}
      <div className="space-y-6">
        {error && <p className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-300">{error}</p>}

        <Section title="Temel Bilgiler">
          <Field label="Ürün Adı *">
            <input className="admin-input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="0,30 Karat Tektaş Pırlanta Yüzük" required />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="URL (slug)" hint={`/urun/${f.slug || "…"}`}>
              <input
                className="admin-input"
                value={f.slug}
                onChange={(e) => { set("slugTouched", true); set("slug", slugify(e.target.value)); }}
              />
            </Field>
            <Field label="Ürün Kodu">
              <input className="admin-input" value={f.sku} onChange={(e) => set("sku", e.target.value)} placeholder="DF-PY-001" />
            </Field>
          </div>
          <Field label="Kategori">
            <select className="admin-input" value={f.category_id} onChange={(e) => set("category_id", e.target.value)}>
              <option value="">— Seçiniz —</option>
              {roots.map((root) => {
                const children = categories.filter((c) => c.parent_id === root.id);
                return children.length ? (
                  <optgroup key={root.id} label={root.name}>
                    <option value={root.id}>{root.name} (genel)</option>
                    {children.map((c) => <option key={c.id} value={c.id}>{root.name} › {c.name}</option>)}
                  </optgroup>
                ) : (
                  <option key={root.id} value={root.id}>{root.name}</option>
                );
              })}
            </select>
          </Field>
          <Field label="Açıklama">
            <textarea className="admin-input min-h-32" value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="Ürünün hikayesi, kullanım önerisi…" />
          </Field>
        </Section>

        <Section title="Görseller">
          <ImageUploader images={images} onChange={(imgs) => { setSaved(false); setImages(imgs); }} folder="products" />
        </Section>

        <Section title="Metal">
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Maden">
              <select className="admin-input" value={f.metal} onChange={(e) => set("metal", e.target.value as MetalType)}>
                <option value="altin">Altın</option>
                <option value="gumus">Gümüş</option>
                <option value="platin">Platin</option>
              </select>
            </Field>
            <Field label="Ayar">
              <select className="admin-input" value={f.ayar} onChange={(e) => set("ayar", e.target.value)}>
                <option value="">—</option>
                {[8, 14, 18, 22, 24].map((a) => <option key={a} value={a}>{a} Ayar</option>)}
              </select>
            </Field>
            <Field label="Renk">
              <select className="admin-input" value={f.color} onChange={(e) => set("color", e.target.value as MetalColor | "")}>
                <option value="">—</option>
                <option value="sari">Sarı</option>
                <option value="beyaz">Beyaz</option>
                <option value="rose">Rose</option>
                <option value="karisik">Karışık</option>
              </select>
            </Field>
            <Field label="Gram">
              <input className="admin-input" inputMode="decimal" value={f.gram} onChange={(e) => set("gram", e.target.value)} placeholder="1,80" />
            </Field>
          </div>
        </Section>

        <Section
          title="Taşlar"
          action={
            <button
              type="button"
              className="admin-btn-ghost px-3 py-1.5"
              onClick={() => setStones((r) => [...r, { key: newKey(), stone_type: "Pırlanta", count: "", carat: "", color: "", clarity: "", shape: "Yuvarlak" }])}
            >
              <Plus className="h-3.5 w-3.5" /> Taş Ekle
            </button>
          }
        >
          {stones.length === 0 ? (
            <p className="text-sm text-mist">Taşsız ürün. Pırlanta/renkli taş varsa ekleyin.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="text-left [&>th]:pb-2 [&>th]:pr-2 [&>th]:text-[10px] [&>th]:font-medium [&>th]:uppercase [&>th]:tracking-[0.12em] [&>th]:text-mist">
                    <th>Taş</th><th className="w-20">Adet</th><th className="w-24">Karat</th><th className="w-20">Renk</th><th className="w-20">Berraklık</th><th>Şekil</th><th className="w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {stones.map((s) => (
                    <tr key={s.key} className="[&>td]:pb-2 [&>td]:pr-2">
                      <td>
                        <input className="admin-input" list="stone-types" value={s.stone_type} onChange={(e) => setStone(s.key, "stone_type", e.target.value)} />
                      </td>
                      <td><input className="admin-input" inputMode="numeric" value={s.count} onChange={(e) => setStone(s.key, "count", e.target.value)} /></td>
                      <td><input className="admin-input" inputMode="decimal" value={s.carat} onChange={(e) => setStone(s.key, "carat", e.target.value)} placeholder="0,30" /></td>
                      <td><input className="admin-input" value={s.color} onChange={(e) => setStone(s.key, "color", e.target.value)} placeholder="F/G" /></td>
                      <td><input className="admin-input" value={s.clarity} onChange={(e) => setStone(s.key, "clarity", e.target.value)} placeholder="SI" /></td>
                      <td><input className="admin-input" list="stone-shapes" value={s.shape} onChange={(e) => setStone(s.key, "shape", e.target.value)} /></td>
                      <td>
                        <button type="button" aria-label="Taşı kaldır" className="p-2 text-mist hover:text-red-400" onClick={() => setStones((r) => r.filter((x) => x.key !== s.key))}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <datalist id="stone-types">
            {["Pırlanta", "Elmas", "Zümrüt", "Safir", "Yakut", "Zirkon", "İnci", "Ametist", "Topaz"].map((t) => <option key={t} value={t} />)}
          </datalist>
          <datalist id="stone-shapes">
            {["Yuvarlak", "Oval", "Baget", "Prenses", "Damla", "Markiz", "Kalp", "Zümrüt Kesim"].map((t) => <option key={t} value={t} />)}
          </datalist>
        </Section>
      </div>

      {/* ---------------- Sağ sütun ---------------- */}
      <div className="space-y-6 xl:sticky xl:top-8 xl:self-start">
        <Section title="Yayın">
          <Toggle label="Sitede yayında" checked={f.is_active} onChange={(v) => set("is_active", v)} />
          <Toggle label="Anasayfa vitrininde" checked={f.is_featured} onChange={(v) => set("is_featured", v)} />
          <Toggle label="'Yeni' rozeti" checked={f.is_new} onChange={(v) => set("is_new", v)} />
          <Field label="Stok Durumu">
            <select className="admin-input" value={f.stock_status} onChange={(e) => set("stock_status", e.target.value as StockStatus)}>
              <option value="stokta">Stokta</option>
              <option value="siparise_ozel">Siparişe Özel</option>
              <option value="tukendi">Tükendi</option>
            </select>
          </Field>
        </Section>

        <Section title="Fiyat (TL)">
          <Field label="Fiyat">
            <input className="admin-input" inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value)} placeholder="31490" />
          </Field>
          <Field label="İndirimli Fiyat" hint="Boş bırakılırsa indirim yok">
            <input className="admin-input" inputMode="decimal" value={f.sale_price} onChange={(e) => set("sale_price", e.target.value)} placeholder="28990" />
          </Field>
          <Toggle label="Fiyatı sitede göster" checked={f.show_price} onChange={(v) => set("show_price", v)} />
          {!f.show_price && <p className="text-xs text-mist">Sitede &quot;Fiyat için sorunuz&quot; yazacak.</p>}
        </Section>

        <Section title="Ölçüler">
          <Field label="Mevcut ölçüler" hint="Virgülle ayırın: 12, 13, 14">
            <input className="admin-input" value={f.sizes} onChange={(e) => set("sizes", e.target.value)} />
          </Field>
        </Section>

        <button type="submit" disabled={pending} className="admin-btn w-full py-3.5">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Kaydediliyor…" : product ? "Değişiklikleri Kaydet" : "Ürünü Oluştur"}
        </button>
        {saved && <p className="text-center text-sm text-emerald-400">✓ Kaydedildi, site güncellendi.</p>}
      </div>
    </form>
  );
}

/* ---------------- Küçük yardımcı bileşenler ---------------- */

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="admin-card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-mist/80">{hint}</span>}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm">
      <span>{label}</span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-5 w-9 shrink-0 rounded-full bg-graphite ring-1 ring-line transition peer-checked:bg-gold peer-checked:ring-gold peer-focus-visible:ring-2 peer-focus-visible:ring-gold-light after:absolute after:left-[3px] after:top-[3px] after:h-3.5 after:w-3.5 after:rounded-full after:bg-mist after:transition peer-checked:after:translate-x-4 peer-checked:after:bg-ink" />
    </label>
  );
}
