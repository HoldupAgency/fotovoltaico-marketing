import { WorksPage, worksMetadata } from "@/components/solar/pages/SolarPages";
import type { SolarPageProps } from "@/components/solar/pages/routing";

/** /en/work — altri locale: 404 (slug tradotto in docs/ARCHITECTURE.md) */
export const generateMetadata = (props: SolarPageProps) => worksMetadata(props, "en");

export default function Page(props: SolarPageProps) {
  return <WorksPage {...props} expected="en" />;
}
