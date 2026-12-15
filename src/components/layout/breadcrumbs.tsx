import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd } from "@/lib/structured-data";

/**
 * Sayfa konumu (Anasayfa › … › Sayfa) ve aynı bilgiyle Google için BreadcrumbList.
 * Son öğe bulunulan sayfadır, link olmaz.
 */
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const trail = [{ name: "Anasayfa", path: "/" }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbLd(trail)} />
      <nav aria-label="Sayfa konumu" className="text-xs text-mist">
        <ol className="flex flex-wrap items-center gap-1.5">
          {trail.map((item, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={item.path} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="h-3 w-3" />}
                {last ? (
                  <span aria-current="page" className="text-ivory/80">{item.name}</span>
                ) : (
                  <Link href={item.path} className="hover:text-gold">{item.name}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
