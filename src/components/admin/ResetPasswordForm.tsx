"use client";

import { useActionState } from "react";
import { type ActionState, updatePassword } from "@/lib/admin/actions/actions";
import { SubmitButton } from "@/components/admin/buttons";
import { TextField } from "@/components/admin/fields";
import FormStatus from "@/components/admin/FormStatus";

export default function ResetPasswordForm() {
  const [state, action] = useActionState<ActionState, FormData>(updatePassword, {});

  return (
    <form action={action} className="space-y-5">
      <TextField label="Nuova password" name="password" type="password" required hint="Almeno 10 caratteri." />
      <TextField label="Ripeti la nuova password" name="confirm" type="password" required />
      <FormStatus state={state} />
      <SubmitButton>Salva password</SubmitButton>
    </form>
  );
}
