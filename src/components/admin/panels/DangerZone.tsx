import ActionForm from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/buttons";
import type { ActionState } from "@/lib/admin/form";

interface DangerZoneProps {
  title: string;
  description: string;
  confirm: string;
  id: string;
  // Tipo di contenuto per le azioni condivise (solar-actions trashRow).
  kind?: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
}

export default function DangerZone({ title, description, confirm, id, kind, action }: DangerZoneProps) {
  return (
    <section className="border-accent/30 my-10 rounded-[20px] border p-5">
      <h3 className="font-s-mono text-accent text-[11px] tracking-[0.14em] uppercase">{title}</h3>
      <p className="text-background/55 mt-2 text-[14px]">{description}</p>
      <ActionForm action={action} fields={kind ? { id, kind } : { id }} errorPlacement="inline" className="mt-4">
        <SubmitButton variant="danger" size="sm" confirm={confirm}>
          {title}
        </SubmitButton>
      </ActionForm>
    </section>
  );
}
