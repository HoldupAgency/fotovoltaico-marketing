"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { locales, localeConfig, type Locale } from "@/lib/locales";

const SCROLL_STORAGE_KEY = "locale-switch-scroll-y";

interface LocaleSwitcherProps {
  currentLocale: Locale;
  /** Classi aggiuntive sul contenitore */
  className?: string;
  onSwitch?: () => void;
}

/**
 * Builds the equivalent path in a target locale by swapping locale-specific
 * slugs (e.g. "i-nostri-lavori" → "our-work") while keeping any other
 * segments (e.g. project slugs) unchanged.
 */
function localizedPath(pathname: string, targetLocale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return `/${targetLocale}`;

  const currentLocale = segments[0] as Locale;
  const rest = segments.slice(1);

  if (rest.length === 0) return `/${targetLocale}`;

  const currentSlugs = localeConfig[currentLocale]?.slugs ?? {};
  const targetSlugs = localeConfig[targetLocale].slugs;
  const reverseMap: Record<string, string> = {};
  for (const [key, value] of Object.entries(currentSlugs)) {
    reverseMap[value] = key;
  }

  const mapped = rest.map((segment) => {
    const key = reverseMap[segment] as keyof typeof targetSlugs | undefined;
    return key && targetSlugs[key] ? targetSlugs[key] : segment;
  });

  return `/${targetLocale}/${mapped.join("/")}`;
}

/**
 * Cerchi interni: diametro scelto così pill (p-1 + bordo 1px) abbia la stessa
 * altezza del CTA header (py-4 + text-sm ≈ 52px).
 */
const circleBase =
  "flex size-[42px] shrink-0 items-center justify-center rounded-full text-sm font-medium uppercase tracking-wide transition-[background-color,color,opacity] duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const circleActive =
  "bg-[#EDEDED]/10 text-background group-data-[theme=light]/header:text-foreground";

const circleInactive =
  "bg-transparent text-background/45 hover:text-background/80 group-data-[theme=light]/header:text-foreground/45 group-data-[theme=light]/header:hover:text-foreground/80";

export default function LocaleSwitcher({
  currentLocale,
  className = "",
  onSwitch,
}: LocaleSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Ripristina la posizione di scroll dopo un cambio lingua, se c'è stata
  // una richiesta esplicita salvata in sessionStorage.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = sessionStorage.getItem(SCROLL_STORAGE_KEY);
    if (raw == null) return;
    const y = Number(raw);
    sessionStorage.removeItem(SCROLL_STORAGE_KEY);
    if (!Number.isFinite(y)) return;
    // Doppio rAF per aspettare il commit del nuovo albero RSC + layout.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: y, left: 0, behavior: "auto" });
      });
    });
  }, [pathname]);

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#141416]/70 p-1 ring-1 ring-[#232326] ${className}`}
    >
      {locales.map((loc) => {
        const selected = loc === currentLocale;
        const href = localizedPath(pathname, loc);
        const isDifferentLocale = loc !== currentLocale;

        const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
          if (!isDifferentLocale) return;
          // Rispetta click con modificatori (apri in nuova tab, ecc.)
          if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
          ) {
            return;
          }
          event.preventDefault();
          onSwitch?.();
          try {
            sessionStorage.setItem(
              SCROLL_STORAGE_KEY,
              String(window.scrollY || window.pageYOffset || 0),
            );
          } catch {
            // sessionStorage can throw in private mode — silently fallthrough.
          }
          router.push(href, { scroll: false });
        };

        return (
          <Link
            key={loc}
            href={href}
            onClick={handleClick}
            prefetch
            scroll={false}
            aria-current={selected ? "true" : undefined}
            className={`font-satoshi ${circleBase} ${selected ? circleActive : circleInactive}`}
          >
            {loc.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
