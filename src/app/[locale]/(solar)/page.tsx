import { HomePage, homeMetadata } from "@/components/solar/pages/SolarPages";
import type { SolarPageProps } from "@/components/solar/pages/routing";

/** /it · /en */
export const generateMetadata = (props: SolarPageProps) => homeMetadata(props);

export default function Page(props: SolarPageProps) {
  return <HomePage {...props} />;
}
