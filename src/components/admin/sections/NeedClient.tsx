import Link from "next/link";
import { buttonClass } from "@/components/admin/buttonClass";
import { adminHref } from "@/lib/admin/links";

// Lavori, video e case study appartengono sempre a un cliente.
export default function NeedClient() {
  return (
    <div className="border-accent/30 rounded-[20px] border p-6">
      <p className="text-background/80 text-[15px]">Prima aggiungi un cliente: ogni lavoro, video e case study appartiene a un brand.</p>
      <Link href={adminHref("clienti", { edit: "new" })} className={`${buttonClass("primary", "sm")} mt-4`}>
        Nuovo cliente
      </Link>
    </div>
  );
}
