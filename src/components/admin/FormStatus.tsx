import type { ActionState } from "@/lib/admin/form";

// Errors of the form above it. Successful saves redirect and show a Notice instead.
export default function FormStatus({ state }: { state: ActionState }) {
  if (!state.error) return null;
  return (
    <p role="alert" className="text-accent text-[14px]">
      {state.error}
    </p>
  );
}
