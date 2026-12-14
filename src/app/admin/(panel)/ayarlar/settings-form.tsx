"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveSettings, type SettingsState } from "./actions";
import type { SiteSettings } from "@/lib/types";

const fields: { name: keyof SiteSettings; label: string; placeholder: string; hint?: string; wide?: boolean }[] = [
  { name: "whatsapp", label: "WhatsApp Numarası", placeholder: "0532 000 00 00", hint: "Otomatik 90532… formatına çevrilir" },
  { name: "phone", label: "Telefon (görünen)", placeholder: "0 (212) 000 00 00" },
  { name: "email", label: "E-posta", placeholder: "info@defnemkuyumculuk.com" },
  { name: "working_hours", label: "Çalışma Saatleri", placeholder: "Pzt – Cmt · 10:00 – 20:00" },
  { name: "address", label: "Adres", placeholder: "Mahalle, sokak, no, ilçe / il", wide: true },
  { name: "map_url", label: "Google Maps Linki", placeholder: "https://maps.app.goo.gl/…", wide: true },
  { name: "instagram_url", label: "Instagram", placeholder: "https://instagram.com/defnemkuyumculuk", wide: true },
];

export function SettingsForm({ settings }: { settings: Partial<SiteSettings> }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});

  return (
    <form action={action} className="admin-card max-w-3xl">
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
            <span className="admin-label">{f.label}</span>
            <input name={f.name} defaultValue={settings[f.name] ?? ""} placeholder={f.placeholder} className="admin-input" />
            {f.hint && <span className="mt-1 block text-[11px] text-mist/80">{f.hint}</span>}
          </label>
        ))}
      </div>
      <div className="mt-8 flex items-center gap-4">
        <button type="submit" disabled={pending} className="admin-btn">
          <Save className="h-4 w-4" /> {pending ? "Kaydediliyor…" : "Kaydet"}
        </button>
        {state.ok && <span className="text-sm text-emerald-400">✓ Kaydedildi</span>}
        {state.error && <span className="text-sm text-red-400">{state.error}</span>}
      </div>
    </form>
  );
}
