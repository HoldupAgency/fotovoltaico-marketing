"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CONFIRM_PATH, LOGIN_PATH, requireAdmin } from "@/lib/admin/auth";
import { type ActionState, text } from "@/lib/admin/form";
import { adminHref } from "@/lib/admin/links";
import { createSessionClient } from "@/lib/supabase/server";

export type { ActionState };

export async function signIn(_: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: text(formData, "email"),
    password: String(formData.get("password") ?? ""),
  });
  if (error || !data.user) return { error: "Email o password errate." };
  if (data.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "Questo account non ha accesso all’admin." };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}

const MIN_PASSWORD_LENGTH = 10;

// Risponde sempre allo stesso modo, così il form non rivela quali email hanno un account.
export async function requestPasswordReset(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = text(formData, "email");
  if (!email) return { error: "Inserisci la tua email." };
  // Le Server Actions girano solo quando Origin coincide con l'host: questo è l'indirizzo del sito stesso.
  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}${CONFIRM_PATH}` });
  if (error) {
    console.error(error);
    if (error.status === 429) return { error: "Troppe richieste. Aspetta qualche minuto e riprova." };
  }
  return { savedAt: Date.now() };
}

// Dal link dell'email: /admin/auth/confirm l'ha già trasformato in una sessione.
export async function updatePassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD_LENGTH) return { error: `Usa almeno ${MIN_PASSWORD_LENGTH} caratteri.` };
  if (password !== String(formData.get("confirm") ?? "")) return { error: "Le due password non coincidono." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error(error);
    if (error.code === "same_password") return { error: "Scegli una password diversa da quella attuale." };
    if (error.code === "weak_password") return { error: "Password troppo debole o già comparsa in violazioni note. Scegline un’altra." };
    return { error: "Impossibile salvare la password. Riprova." };
  }
  redirect(adminHref("home", {}, "password"));
}
