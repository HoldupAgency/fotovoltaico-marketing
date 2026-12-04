import { VideosPage, videosMetadata } from "@/components/solar/pages/SolarPages";
import type { SolarPageProps } from "@/components/solar/pages/routing";

/** /en/videos — altri locale: 404 (slug tradotto in docs/ARCHITECTURE.md) */
export const generateMetadata = (props: SolarPageProps) => videosMetadata(props, "en");

export default function Page(props: SolarPageProps) {
  return <VideosPage {...props} expected="en" />;
}
