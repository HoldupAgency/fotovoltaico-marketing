import Image from "next/image";
import type { ReactNode } from "react";
import AnimatedWordsReveal from "@/components/animations/text/AnimatedWordsReveal";
import ArrowButton from "@/components/ui/ArrowButton";

/** Stesso container del sito principale (Container.tsx) */
export function SContainer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1300px] px-6 md:px-8 2xl:max-w-[1650px] ${className}`}>{children}</div>;
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`font-s-mono border-background/15 bg-background/[0.06] text-background inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-[11px] tracking-[0.14em] uppercase backdrop-blur ${className}`}
    >
      <i className="s-pill-dot" aria-hidden />
      {children}
    </span>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`font-s-mono text-s-muted flex items-center gap-3 text-[11px] tracking-[0.16em] uppercase 2xl:text-[12px] ${className}`}>
      <span className="s-bar" aria-hidden />
      {children}
    </div>
  );
}

export function MonoLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-s-mono text-[11px] tracking-[0.14em] uppercase ${className}`}>{children}</span>;
}

/** Headline animata parola per parola; `{testo}` = accento arancione */
export function SHeading({
  text,
  as: Tag = "h2",
  className = "",
  hero = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  hero?: boolean;
}) {
  return (
    <Tag className={className}>
      <AnimatedWordsReveal text={text} whenInView={!hero} />
    </Tag>
  );
}

export const H2_CLASS =
  "text-background text-[36px] leading-[0.98] sm:text-[44px] md:text-[56px] xl:text-[64px] 2xl:text-[80px]";

export function SectionHead({
  eyebrow,
  title,
  aside,
  className = "",
}: {
  eyebrow: string;
  title: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-10 grid gap-6 md:mb-14 lg:grid-cols-12 lg:items-end ${className}`}>
      <div className="lg:col-span-8">
        <Eyebrow className="mb-5">{eyebrow}</Eyebrow>
        <SHeading text={title} className={H2_CLASS} />
      </div>
      {aside && <div className="lg:col-span-4 lg:justify-self-end">{aside}</div>}
    </div>
  );
}

/** CTA primaria (ArrowButton del sito principale, token arancioni via .solar) */
export function PrimaryButton({ label, href, onClick }: { label: string; href?: string; onClick?: () => void }) {
  return (
    <ArrowButton
      label={label}
      href={href}
      onClick={onClick}
      bgColor="var(--color-accent)"
      textColor="var(--color-foreground)"
      circleColor="var(--color-foreground)"
      arrowColor="var(--color-background)"
    />
  );
}

export function GhostButton({ label, href }: { label: string; href: string }) {
  return (
    <ArrowButton
      label={label}
      href={href}
      bgColor="transparent"
      textColor="var(--color-background)"
      circleColor="var(--color-background)"
      arrowColor="var(--color-foreground)"
      className="ring-background/20 hover:ring-background/50 ring-1 ring-inset"
    />
  );
}

/** Wordmark testuale finché non arrivano i loghi dei clienti */
export function ClientMark({ name, logo, className = "" }: { name: string; logo?: string | null; className?: string }) {
  if (logo) {
    return <Image src={logo} alt={name} width={320} height={128} sizes="200px" className={`h-8 w-auto object-contain ${className}`} />;
  }
  return <span className={`font-s-display font-semibold tracking-[-0.03em] ${className}`}>{name}</span>;
}
