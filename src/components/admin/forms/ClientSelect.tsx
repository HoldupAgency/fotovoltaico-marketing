import { FIELD_INPUT, FIELD_LABEL, Hint } from "@/components/admin/fields";

export interface ClientOption {
  id: string;
  name: string;
  is_published: boolean;
}

export default function ClientSelect({ clients, defaultValue, onChange }: { clients: ClientOption[]; defaultValue?: string; onChange?: (id: string) => void }) {
  return (
    <label className="block">
      <span className={FIELD_LABEL}>Cliente *</span>
      <select name="client_id" defaultValue={defaultValue ?? ""} required onChange={(event) => onChange?.(event.target.value)} className={FIELD_INPUT}>
        <option value="" disabled>
          Scegli il cliente…
        </option>
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {client.name}
            {client.is_published ? "" : " (nascosto)"}
          </option>
        ))}
      </select>
      <Hint>Compare anche nella pagina di questo cliente.</Hint>
    </label>
  );
}
