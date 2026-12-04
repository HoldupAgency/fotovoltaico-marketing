// Modulo semplice (non client) così anche i Server Components lo usano. Pill come i bottoni del sito Solar.
const VARIANTS = {
  primary: "border-accent bg-accent text-foreground hover:bg-[#ff7a3d] hover:border-[#ff7a3d]",
  secondary: "border-background/20 text-background hover:border-background/60",
  danger: "border-accent/50 text-accent hover:border-accent hover:bg-accent/10",
  ghost: "border-transparent text-background/60 hover:text-background",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

export function buttonClass(variant: ButtonVariant = "secondary", size: "md" | "sm" = "md") {
  const box = size === "sm" ? "h-9 px-4 text-[13px]" : "h-11 px-6 text-[14px]";
  return `inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border font-medium whitespace-nowrap transition-colors disabled:cursor-wait disabled:opacity-50 ${box} ${VARIANTS[variant]}`;
}

// Bottone tondo con icona (azioni sulle card: nascondi, modifica, elimina). Ogni variante ha il suo sfondo,
// così le classi non si contendono background e colore.
export function iconButtonClass(variant: "default" | "danger" | "accent" = "default") {
  const tone =
    variant === "accent"
      ? "border-accent bg-accent text-foreground hover:bg-[#ff7a3d]"
      : variant === "danger"
        ? "border-background/15 bg-foreground/75 text-background/80 hover:border-accent hover:bg-accent hover:text-foreground"
        : "border-background/15 bg-foreground/75 text-background/80 hover:border-background hover:bg-background hover:text-foreground";
  return `inline-flex size-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition-colors disabled:cursor-wait disabled:opacity-50 ${tone}`;
}
