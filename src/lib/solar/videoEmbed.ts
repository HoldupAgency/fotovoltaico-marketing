/**
 * Converte un link di hosting esterno (YouTube, Vimeo, Bunny Stream) nell'URL
 * di embed per l'iframe. Ritorna null se il link è vuoto o non riconosciuto.
 */
export function toEmbedUrl(url: string): string | null {
  if (!url) return null;

  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }

  const host = u.hostname.replace(/^www\./, "");

  // YouTube: watch?v=, youtu.be/, shorts/, embed/
  if (host === "youtu.be") {
    const id = u.pathname.slice(1);
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1` : null;
  }
  if (host.endsWith("youtube.com")) {
    const id =
      u.searchParams.get("v") ??
      u.pathname.match(/^\/(?:shorts|embed)\/([^/?]+)/)?.[1] ??
      null;
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1` : null;
  }

  // Vimeo: vimeo.com/123 o player.vimeo.com/video/123
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = u.pathname.match(/(\d+)/)?.[1];
    return id ? `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` : null;
  }

  // Bunny Stream: iframe.mediadelivery.net/play|embed/{lib}/{id}
  if (host === "iframe.mediadelivery.net" || host === "player.mediadelivery.net") {
    const m = u.pathname.match(/^\/(?:play|embed)\/(\d+)\/([\w-]+)/);
    return m ? `https://iframe.mediadelivery.net/embed/${m[1]}/${m[2]}?autoplay=true` : null;
  }

  return null;
}
