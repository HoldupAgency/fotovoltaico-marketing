"use client";

import Link from "next/link";
import { useActionState } from "react";
import { type ActionState, requestPasswordReset } from "@/lib/admin/actions/actions";
import { buttonClass } from "@/components/admin/buttonClass";
import { SubmitButton } from "@/components/admin/buttons";
import { TextField } from "@/components/admin/fields";
import FormStatus from "@/components/admin/FormStatus";
import { LOGIN_PATH } from "@/lib/admin/paths";

export default function ForgotPasswordForm({ expired }: { expired: boolean }) {
  const [state, action] = useActionState<ActionState, FormData>(
    requestPasswordReset,
    expired ? { error: "Il link è scaduto o è già stato usato. Richiedine uno nuovo." } : {},
  );

  if (state.savedAt) {
    return (
      <div className="space-y-5">
        <p role="status" className="text-sm text-background/70">
          Se l’email corrisponde a un account admin, ti abbiamo inviato un link per reimpostare la password. Controlla la posta (anche lo spam) e apri il link in questo browser.
        </p>
        <Link href={LOGIN_PATH} className={buttonClass("secondary", "sm")}>
          Torna al login
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <p className="text-sm text-background/60">Inserisci la tua email: ti invieremo un link per scegliere una nuova password.</p>
      <TextField label="Email" name="email" type="email" required />
      <FormStatus state={state} />
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton>Invia link</SubmitButton>
        <Link href={LOGIN_PATH} className={buttonClass("ghost", "sm")}>
          Torna al login
        </Link>
      </div>
    </form>
  );
}
