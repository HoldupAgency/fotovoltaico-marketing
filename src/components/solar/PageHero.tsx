import Link from "next/link";
import type { ReactNode } from "react";
import { SContainer, Pill, SHeading } from "./ui";
import Reveal from "./Reveal";

/** Hero delle pagine interne: pill + titolo + lead, griglia e glow come la home */
export default function PageHero({
  pill,
  title,
  lead,
  back,
  children,
}: {
  pill: string;
  title: string;
  lead?: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-[130px] pb-14 md:pt-[180px] md:pb-20">
      <div className="s-grid-squares" aria-hidden />
      <div className="s-glow -top-40 -right-40 h-[520px] w-[520px] opacity-60" aria-hidden />
      <SContainer className="relative">
        {back && (
          <Link href={back.href} className="font-s-mono text-s-muted hover:text-accent mb-8 inline-block text-[11px] tracking-[0.14em] uppercase transition-colors">
            ← {back.label}
          </Link>
        )}
        <div className="mb-7">
          <Pill>{pill}</Pill>
        </div>
        <SHeading
          as="h1"
          hero
          text={title}
          className="text-background max-w-[18ch] text-[40px] leading-[0.95] sm:text-[48px] md:text-[64px] xl:text-[76px] 2xl:text-[96px]"
        />
        {lead && (
          <Reveal delay={0.4}>
            <p className="text-background/70 mt-8 max-w-[560px] text-[17px] leading-relaxed md:text-[19px]">{lead}</p>
          </Reveal>
        )}
        {children}
      </SContainer>
    </section>
  );
}
