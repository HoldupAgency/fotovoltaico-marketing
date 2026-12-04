"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { type ButtonVariant, buttonClass } from "@/components/admin/buttonClass";

interface SubmitButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: "md" | "sm";
  confirm?: string;
  label?: string;
  name?: string;
  value?: string;
  // Sostituisce lo stile pill (es. bottoni tondi con icona sulle card).
  className?: string;
  title?: string;
}

// Submit button that shows the pending state and can ask for confirmation first (deletes).
export function SubmitButton({ children, variant = "primary", size = "md", confirm, label, name, value, className, title }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      aria-label={label}
      title={title ?? label}
      disabled={pending}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
      className={className ?? buttonClass(variant, size)}
    >
      {children}
    </button>
  );
}
