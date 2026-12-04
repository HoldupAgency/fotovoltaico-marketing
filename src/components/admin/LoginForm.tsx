"use client";

import { useActionState } from "react";
import { type ActionState, signIn } from "@/lib/admin/actions/actions";
import { SubmitButton } from "@/components/admin/buttons";
import { TextField } from "@/components/admin/fields";
import FormStatus from "@/components/admin/FormStatus";

export default function LoginForm({ denied }: { denied: boolean }) {
  const [state, action] = useActionState<ActionState, FormData>(signIn, denied ? { error: "Questo account non ha accesso all’admin." } : {});

  return (
    <form action={action} className="space-y-5">
      <TextField label="Email" name="email" type="email" required />
      <TextField label="Password" name="password" type="password" required />
      <FormStatus state={state} />
      <SubmitButton>Accedi</SubmitButton>
    </form>
  );
}
