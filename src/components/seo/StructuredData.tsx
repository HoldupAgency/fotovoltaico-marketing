/**
 * Blocco JSON-LD. Accetta un oggetto schema.org o un array (diventa un @graph).
 *
 * I testi arrivano anche da /admin: `<`, `>` e `&` sono codificati come \u00XX così un valore come
 * "</script>" non può chiudere il tag (il JSON resta identico per chi lo legge).
 */

type SchemaObject = Record<string, unknown>;

interface StructuredDataProps {
  data: SchemaObject | SchemaObject[];
  /** Id per distinguere più script nella stessa pagina */
  id?: string;
}

const UNSAFE = new RegExp("[<>&\u2028\u2029]", "g");

export function serializeJsonLd(data: SchemaObject | SchemaObject[]): string {
  const value = Array.isArray(data)
    ? { "@context": "https://schema.org", "@graph": data.map((node) => Object.fromEntries(Object.entries(node).filter(([key]) => key !== "@context"))) }
    : data;
  return JSON.stringify(value).replace(UNSAFE, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

export default function StructuredData({ data, id }: StructuredDataProps) {
  return <script type="application/ld+json" id={id} dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
