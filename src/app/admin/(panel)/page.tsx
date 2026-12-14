import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";

export default async function AdminHome() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase.from("products").select("is_active, is_featured, product_images(id)");
  const products = data ?? [];

  const total = products.length;
  const active = products.filter((p) => p.is_active).length;
  const featured = products.filter((p) => p.is_featured).length;
  const noImage = products.filter((p) => p.product_images.length === 0).length;

  const stats = [
    { label: "Toplam Ürün", value: total },
    { label: "Yayında", value: active },
    { label: "Vitrinde", value: featured },
    { label: "Görseli Eksik", value: noImage, warn: noImage > 0 },
  ];

  return (
    <>
      <PageHeader
        title="Genel Bakış"
        action={
          <Link href="/admin/urunler/yeni" className="admin-btn">
            <Plus className="h-4 w-4" /> Yeni Ürün
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="admin-card">
            <p className="admin-label">{s.label}</p>
            <p className={`mt-2 font-serif text-5xl ${s.warn ? "text-amber-400" : "text-gold"}`}>{s.value}</p>
          </div>
        ))}
      </div>
    </>
  );
}
