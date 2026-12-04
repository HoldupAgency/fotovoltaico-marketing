// Upload diretto dal browser a Supabase Storage con avanzamento (supabase-js non lo espone).
// La sessione admin è autorizzata dalle policy del bucket. Solo browser.

import { createBrowserSupabase } from "@/lib/supabase/browser";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

export class UploadError extends Error {}

function message(status: number, body: string): string {
  if (status === 413 || /exceeded the maximum allowed size|Payload too large/i.test(body)) return "Il file supera il limite consentito dallo spazio di archiviazione.";
  if (status === 401 || status === 403) return "La sessione è scaduta o non hai i permessi. Ricarica la pagina e accedi di nuovo.";
  if (/quota|storage limit|exceed/i.test(body)) return "Spazio di archiviazione esaurito. Libera spazio (svuota il cestino) o passa a un piano Supabase superiore.";
  if (/mime|content type/i.test(body)) return "Formato non accettato.";
  if (status >= 500) return "Il servizio di archiviazione non risponde. Riprova tra qualche minuto.";
  return `Caricamento non riuscito (errore ${status}). Riprova.`;
}

export async function uploadWithProgress(bucket: string, path: string, blob: Blob, onProgress: (progress: number) => void, signal?: AbortSignal): Promise<void> {
  const { data } = await createBrowserSupabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new UploadError("La sessione è scaduta. Ricarica la pagina e accedi di nuovo.");

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", SUPABASE_PUBLISHABLE_KEY);
    xhr.setRequestHeader("Content-Type", blob.type);
    // Nomi univoci per file: i browser e la CDN possono tenerli in cache per sempre.
    xhr.setRequestHeader("Cache-Control", "max-age=31536000");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (event) => event.lengthComputable && onProgress(event.loaded / event.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new UploadError(message(xhr.status, xhr.responseText))));
    xhr.onerror = () => reject(new UploadError("Connessione interrotta durante il caricamento. Controlla la rete e riprova."));
    xhr.onabort = () => reject(new UploadError("Caricamento annullato."));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(blob);
  });
}
