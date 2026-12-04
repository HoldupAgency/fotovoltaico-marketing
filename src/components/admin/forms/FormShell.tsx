"use client";

import Link from "next/link";
import { type ReactNode, useActionState, useRef } from "react";
import { buttonClass } from "@/components/admin/buttonClass";
import { SubmitButton } from "@/components/admin/buttons";
import FormStatus from "@/components/admin/FormStatus";
import { UnsavedBadge, useUnsavedChanges } from "@/components/admin/useUnsavedChanges";
import type { ActionState } from "@/lib/admin/form";

interface FormShellProps {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  id?: string;
  submitLabel: string;
  cancelHref: string;
  children: ReactNode;
}

// Cornice comune dei form admin: id nascosto, Salva/Annulla, errori e avviso "modifiche non salvate".
export default function FormShell({ action, id, submitLabel, cancelHref, children }: FormShellProps) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  const dirty = useUnsavedChanges(formRef);

  return (
    <form ref={formRef} action={formAction} className="space-y-6 pb-2">
      {id && <input type="hidden" name="id" value={id} />}
      {children}
      <div className="border-s-line bg-foreground/95 sticky bottom-0 z-10 -mx-5 flex flex-wrap items-center gap-4 border-t px-5 py-4 backdrop-blur md:-mx-8 md:px-8">
        <SubmitButton>{submitLabel}</SubmitButton>
        <Link href={cancelHref} className={buttonClass("ghost")}>
          Annulla
        </Link>
        <FormStatus state={state} />
        <UnsavedBadge dirty={dirty} />
      </div>
    </form>
  );
}
