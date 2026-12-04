import { CasesPage, casesMetadata } from "@/components/solar/pages/SolarPages";
import type { SolarPageProps } from "@/components/solar/pages/routing";

/** /it/case-study — altri locale: 404 (slug tradotto in docs/ARCHITECTURE.md) */
export const generateMetadata = (props: SolarPageProps) => casesMetadata(props, "it");

export default function Page(props: SolarPageProps) {
  return <CasesPage {...props} expected="it" />;
}
