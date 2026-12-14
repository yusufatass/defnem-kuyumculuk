"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data";

export interface SettingsState {
  ok?: boolean;
  error?: string;
}

const FIELDS = ["whatsapp", "phone", "email", "address", "map_url", "instagram_url", "working_hours"] as const;

export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const { supabase } = await requireAdmin();

  const row: Record<string, string | null> = {};
  for (const key of FIELDS) {
    const v = String(formData.get(key) ?? "").trim();
    row[key] = v || null;
  }
  // WhatsApp: sadece rakam, başında 90
  if (row.whatsapp) {
    let digits = row.whatsapp.replace(/\D/g, "");
    if (digits.startsWith("0")) digits = "9" + digits;
    if (digits.length === 10) digits = "90" + digits;
    row.whatsapp = digits;
  }

  const { error } = await supabase.from("settings").update({ ...row, updated_at: new Date().toISOString() }).eq("id", 1);
  if (error) return { error: "Kaydedilemedi: " + error.message };

  updateTag(TAGS.settings);
  return { ok: true };
}
