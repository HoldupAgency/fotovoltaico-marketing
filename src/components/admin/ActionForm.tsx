"use client";

import { type ReactNode, useActionState } from "react";
import type { ActionState } from "@/lib/admin/form";

interface ActionFormProps {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  // Sent as hidden inputs (id, direction…).
  fields?: Record<string, string>;
  children: ReactNode;
  // "popover" floats under small row buttons without shifting the row; "inline" sits below the form.
  errorPlacement?: "popover" | "inline";
  className?: string;
}

// Form for one-click admin actions (move, publish, delete, create) that shows what went wrong next to the button.
export default function ActionForm({ action, fields = {}, children, errorPlacement = "popover", className = "" }: ActionFormProps) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, {});

  return (
    <form action={formAction} className={`relative ${className}`}>
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
      {state.error && (
        <p
          role="alert"
          className={
            errorPlacement === "popover"
              ? "absolute top-full right-0 z-10 mt-1 w-max max-w-64 border border-accent/50 bg-s-surface px-2 py-1 text-[11px] leading-snug text-accent"
              : "mt-2 text-[11px] leading-snug text-accent"
          }
        >
          {state.error}
        </p>
      )}
    </form>
  );
}
