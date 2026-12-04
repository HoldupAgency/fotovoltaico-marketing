import { ClientsPage, clientsMetadata } from "@/components/solar/pages/SolarPages";
import type { SolarPageProps } from "@/components/solar/pages/routing";

/** /en/clients — altri locale: 404 (slug tradotto in docs/ARCHITECTURE.md) */
export const generateMetadata = (props: SolarPageProps) => clientsMetadata(props, "en");

export default function Page(props: SolarPageProps) {
  return <ClientsPage {...props} expected="en" />;
}
