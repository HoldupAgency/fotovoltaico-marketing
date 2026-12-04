import { deleteForever, emptyTrash, restoreFromTrash } from "@/lib/admin/actions/trash-actions";
import ActionForm from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/buttons";
import EmptyList from "@/components/admin/panels/EmptyList";
import { SectionHeader } from "@/components/admin/ui/AdminShell";
import type { AdminSupabase } from "@/lib/admin/auth";
import { listTrash, TRASH_DAYS, type TrashItem } from "@/lib/admin/trash";

const KIND_LABEL: Record<TrashItem["kind"], string> = { client: "Cliente", work: "Lavoro", video: "Video", case: "Case study" };

function details(item: TrashItem): string {
  if (item.kind === "client") return item.childCount ? `con ${item.childCount} ${item.childCount === 1 ? "contenuto" : "contenuti"}` : "";
  return item.parent ? `di “${item.parent}”` : "";
}

function expiry(days: number): string {
  if (days <= 0) return "Eliminato definitivamente al prossimo accesso";
  return days === 1 ? "Eliminato definitivamente domani" : `Eliminato definitivamente tra ${days} giorni`;
}

export default async function TrashPanel({ supabase }: { supabase: AdminSupabase }) {
  const items = await listTrash(supabase);

  return (
    <>
      <SectionHeader
        eyebrow="Cestino"
        title="Elementi eliminati"
        description={`Restano qui ${TRASH_DAYS} giorni e non compaiono sul sito. Ripristinandoli tornano in fondo alla loro sezione; se erano online, tornano subito online.`}
        action={
          items.length > 0 && (
            <ActionForm action={emptyTrash}>
              <SubmitButton variant="danger" size="sm" confirm={`Eliminare definitivamente tutti i ${items.length} elementi del cestino, con le loro foto? L’operazione non si può annullare.`}>
                Svuota cestino
              </SubmitButton>
            </ActionForm>
          )
        }
      />
      {items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="border-s-line bg-s-surface flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] border p-5">
              <span className="min-w-0 flex-1">
                <span className="font-s-mono text-accent block text-[11px] tracking-[0.14em] uppercase">
                  {KIND_LABEL[item.kind]} {details(item) && `· ${details(item)}`}
                </span>
                <span className="font-s-display text-background mt-1 block truncate text-[20px] font-semibold">{item.title}</span>
                <span className="text-background/45 mt-1 block text-[13px]">{expiry(item.daysLeft)}</span>
              </span>
              <ActionForm action={restoreFromTrash} fields={{ kind: item.kind, id: item.id }}>
                <SubmitButton variant="secondary" size="sm">
                  Ripristina
                </SubmitButton>
              </ActionForm>
              <ActionForm action={deleteForever} fields={{ kind: item.kind, id: item.id }}>
                <SubmitButton
                  variant="danger"
                  size="sm"
                  confirm={`Eliminare definitivamente “${item.title}”${item.childCount ? ` e ${details(item).replace("con ", "i suoi ")}` : ""}? L’operazione non si può annullare.`}
                >
                  Elimina definitivamente
                </SubmitButton>
              </ActionForm>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyList>Il cestino è vuoto.</EmptyList>
      )}
    </>
  );
}
