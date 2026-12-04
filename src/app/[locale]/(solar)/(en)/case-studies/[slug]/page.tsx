import { CasePage, caseMetadata, caseStaticParams } from "@/components/solar/pages/SolarPages";
import type { SolarPageProps } from "@/components/solar/pages/routing";

/** /en/case-studies/[slug] — altri locale: 404 */
// Cache Components: almeno un risultato per locale. Sul locale sbagliato la pagina risponde 404.
export function generateStaticParams() {
  return caseStaticParams();
}

export const generateMetadata = (props: SolarPageProps) => caseMetadata(props, "en");

export default function Page(props: SolarPageProps) {
  return <CasePage {...props} expected="en" />;
}
