import { ClientPage, clientMetadata, clientStaticParams } from "@/components/solar/pages/SolarPages";
import type { SolarPageProps } from "@/components/solar/pages/routing";

/** /en/clients/[slug] — altri locale: 404 */
// Cache Components: almeno un risultato per locale. Sul locale sbagliato la pagina risponde 404.
export function generateStaticParams() {
  return clientStaticParams();
}

export const generateMetadata = (props: SolarPageProps) => clientMetadata(props, "en");

export default function Page(props: SolarPageProps) {
  return <ClientPage {...props} expected="en" />;
}
