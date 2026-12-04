import { draftMode } from "next/headers";
import PreviewBannerBar from "./PreviewBannerBar";

// Visibile solo quando un admin ha aperto l'anteprima (/admin/preview): per i visitatori non rende nulla.
export default async function PreviewBanner() {
  if (!(await draftMode()).isEnabled) return null;
  return <PreviewBannerBar />;
}
