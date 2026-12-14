"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProduct, toggleProductField } from "./actions";

export function RowToggle({ id, field, value }: { id: string; field: "is_active" | "is_featured"; value: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(value);
  const [pending, startTransition] = useTransition();

  return (
    <button
      role="switch"
      aria-checked={optimistic}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          const res = await toggleProductField(id, field, !optimistic);
          if (!res.ok) alert(res.error);
        })
      }
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
        optimistic ? "bg-gold" : "bg-graphite ring-1 ring-line"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full transition ${optimistic ? "translate-x-[18px] bg-ink" : "translate-x-[3px] bg-mist"}`}
      />
    </button>
  );
}

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      aria-label="Sil"
      className="admin-btn-danger"
      onClick={() => {
        if (!confirm(`"${name}" kalıcı olarak silinsin mi? Görselleri de silinecek.`)) return;
        startTransition(async () => {
          const res = await deleteProduct(id);
          if (!res.ok) alert(res.error);
          router.refresh();
        });
      }}
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}
