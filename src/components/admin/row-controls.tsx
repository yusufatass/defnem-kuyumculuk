"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { ActionResult } from "@/lib/admin/product-input";

/**
 * Admin tablolarında ortak satır kontrolleri. Server Action'lar `.bind(null, id)` ile
 * bağlanıp prop olarak verilir; böylece aynı bileşen her tabloda kullanılabilir.
 */

export function ActiveSwitch({
  value,
  action,
  label = "Yayında",
}: {
  value: boolean;
  action: (value: boolean) => Promise<ActionResult>;
  label?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(value);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimistic}
      aria-label={label}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          const res = await action(!optimistic);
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

export function MoveButtons({
  action,
  first,
  last,
}: {
  action: (direction: "up" | "down") => Promise<ActionResult>;
  first: boolean;
  last: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const move = (direction: "up" | "down") =>
    startTransition(async () => {
      const res = await action(direction);
      if (!res.ok) alert(res.error);
      router.refresh();
    });

  const btn = "p-1.5 text-mist transition hover:text-gold disabled:opacity-20 disabled:hover:text-mist";
  return (
    <div className={`inline-flex ${pending ? "opacity-50" : ""}`}>
      <button type="button" aria-label="Yukarı taşı" className={btn} disabled={first || pending} onClick={() => move("up")}>
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button type="button" aria-label="Aşağı taşı" className={btn} disabled={last || pending} onClick={() => move("down")}>
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function DeleteButton({
  action,
  confirmText,
  disabledReason,
}: {
  action: () => Promise<ActionResult>;
  confirmText: string;
  /** Doluysa buton pasif olur ve bu metin ipucu olarak görünür */
  disabledReason?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending || Boolean(disabledReason)}
      aria-label="Sil"
      title={disabledReason ?? "Sil"}
      className="admin-btn-danger disabled:cursor-not-allowed"
      onClick={() => {
        if (!confirm(confirmText)) return;
        startTransition(async () => {
          const res = await action();
          if (!res.ok) alert(res.error);
          router.refresh();
        });
      }}
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}
