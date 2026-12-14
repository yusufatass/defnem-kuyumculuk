"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { filtersToQuery, type Filters } from "@/lib/catalog";

/** Filtreleri URL'ye yazar; sayfa kaydırılmaz, geçmişe yeni kayıt eklenmez. */
export function useFilterNav(basePath: string, current: Filters) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const update = (patch: Partial<Filters>) => {
    const next = { ...current, ...patch };
    startTransition(() => router.replace(basePath + filtersToQuery(next), { scroll: false }));
  };

  return { update, pending };
}
