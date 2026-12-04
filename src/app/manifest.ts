import type { MetadataRoute } from "next";

// Icone app dal kit del logo (icona-app nera: simbolo colore su fondo nero).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fotovoltaico Marketing",
    short_name: "FV Marketing",
    start_url: "/it",
    display: "browser",
    background_color: "#0A0908",
    theme_color: "#0A0908",
    icons: [
      { src: "/img/brand/fvm-icona-app-192.png", sizes: "192x192", type: "image/png" },
      { src: "/img/brand/fvm-icona-app-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
