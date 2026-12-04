"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import type { Locale } from "@/lib/locales";
import { useScroll } from "@/hooks/useScroll";
import { useBooking } from "@/context/BookingContext";
import BookingButton from "@/components/ui/BookingButton";
import LocaleSwitcher from "@/components/ui/LocaleSwitcher";
import { AGENCY_URL, solarHref, solarNav, type SolarDict } from "@/lib/solar/i18n";

function Brand({ locale, aria }: { locale: Locale; aria: string }) {
  return (
    <Link href={solarHref(locale)} aria-label={aria} className="flex items-center gap-3">
      {/* Logo orizzontale "colore su scuro": l'header è sempre su fondo nero. */}
      <Image src="/img/brand/fvm-logo-orizzontale-colore-su-scuro.svg" alt="" width={911} height={163} priority className="h-[34px] w-auto min-[900px]:h-[40px]" />
    </Link>
  );
}

export default function SolarHeader({ locale, t }: { locale: Locale; t: SolarDict["nav"] }) {
  const pathname = usePathname();
  const { isScrolled } = useScroll(10);
  const { openBooking } = useBooking();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const nav = solarNav(locale, t);

  // Entrata dall'alto, come AnimatedHeader del sito principale
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(el, { yPercent: -100 }, { yPercent: 0, duration: 0.95, ease: "expo.out" });
    return () => {
      tween.kill();
    };
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    const links = menu.querySelectorAll("[data-mlink]");
    if (menuOpen) {
      gsap.to(menu, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "expo.inOut" });
      gsap.fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.25 });
    } else {
      gsap.to(menu, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, ease: "expo.inOut" });
    }
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
          isScrolled || menuOpen ? "border-s-line bg-foreground/80 backdrop-blur-xl" : "border-transparent bg-transparent"
        }`}
      >
        <div className="relative mx-auto flex h-[75px] w-full max-w-[1300px] items-center justify-between px-6 md:px-8 2xl:max-w-[1650px]">
          <Brand locale={locale} aria={t.homeAria} />

          <nav aria-label="Solar" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 min-[900px]:flex 2xl:gap-10">
            {nav.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`relative text-[14px] transition-colors 2xl:text-[16px] ${
                  isActive(l.href) ? "text-background" : "text-background/60 hover:text-background"
                }`}
              >
                {l.label}
                {isActive(l.href) && <span className="bg-accent absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full" aria-hidden />}
              </Link>
            ))}
            {/* Ritorno al sito principale dell'agenzia */}
            <span className="bg-background/20 hidden h-4 w-px min-[1100px]:block" aria-hidden />
            <a href={`${AGENCY_URL}/${locale}`} className="text-background/60 hover:text-background hidden text-[14px] whitespace-nowrap transition-colors min-[1100px]:block 2xl:text-[16px]">
              {t.agency}
            </a>
          </nav>

          <div className="hidden items-center gap-4 min-[900px]:flex">
            <LocaleSwitcher currentLocale={locale} />
            <BookingButton
              label={t.contact}
              bgColor="var(--color-accent)"
              textColor="var(--color-foreground)"
              circleColor="var(--color-foreground)"
              arrowColor="var(--color-background)"
            />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="solar-mmenu"
            aria-label={menuOpen ? t.closeMenu : t.openMenu}
            className="border-background/20 relative flex h-11 w-11 items-center justify-center rounded-full border min-[900px]:hidden"
          >
            <span className={`bg-background absolute h-[1.5px] w-4 transition-transform duration-300 ${menuOpen ? "rotate-45" : "-translate-y-[3px]"}`} />
            <span className={`bg-background absolute h-[1.5px] w-4 transition-transform duration-300 ${menuOpen ? "-rotate-45" : "translate-y-[3px]"}`} />
          </button>
        </div>
      </header>

      <div
        ref={menuRef}
        id="solar-mmenu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
        className="bg-foreground fixed inset-0 z-40 flex flex-col justify-between overflow-hidden px-6 pt-[110px] pb-10 min-[900px]:hidden"
      >
        <div className="s-glow -right-1/3 -bottom-1/4 h-[70vw] w-[70vw]" aria-hidden />
        <nav aria-label="Solar mobile" className="relative flex flex-col">
          {[{ label: t.home, href: solarHref(locale) }, ...nav, { label: t.agency, href: `${AGENCY_URL}/${locale}` }].map((l, i) => (
            <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="border-s-line flex items-baseline gap-4 overflow-hidden border-b py-3">
              <span className="font-s-mono text-accent text-[11px]">0{i + 1}</span>
              <span data-mlink className="font-s-display text-background inline-block text-[40px] leading-none font-semibold tracking-[-0.04em]">
                {l.label}
              </span>
            </Link>
          ))}
        </nav>
        <div className="relative flex flex-col items-center gap-5">
          <LocaleSwitcher currentLocale={locale} onSwitch={() => setMenuOpen(false)} />
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              openBooking();
            }}
            className="bg-accent text-foreground w-full rounded-full py-4 text-[15px] font-medium"
          >
            {t.book}
          </button>
          <p className="font-s-mono text-s-muted text-center text-[11px] tracking-[0.14em] uppercase">{t.offices}</p>
        </div>
      </div>
    </>
  );
}
