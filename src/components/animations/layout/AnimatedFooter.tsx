"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";

/** Selettori dei gruppi animabili, marcati dal consumer con data-attribute.
 *  Evita di imporre struttura e wrapping div extra dentro al `<footer>`. */
const CTA_BUTTON_SELECTOR = "[data-footer-cta]";
const COLUMN_SELECTOR = "[data-footer-column]";
const COPYRIGHT_SELECTOR = "[data-footer-copyright]";

/** Fade-in up con coda morbida (power4.out), allineato allo stile home. */
const Y_FROM = 24;
const DURATION_S = 0.72;
const EASE = "power4.out" as const;

/** Il pulsante parte dopo che il titolo (word reveal) ha fatto gran parte della corsa. */
const CTA_BUTTON_DELAY_S = 0.55;
/** Stagger tra le colonne link, una alla volta. */
const COLUMN_STAGGER_S = 0.12;

const IO_OPTIONS: IntersectionObserverInit = {
  root: null,
  threshold: 0.15,
  rootMargin: "0px 0px -10% 0px",
};

/** Il copyright è un'unica riga sottile all'estremità inferiore della pagina:
 *  con l'inset -10% bottom + threshold 0.15 rischia di non intersecare mai
 *  abbastanza l'area di osservazione → il reveal non parte e resta a
 *  opacità 0. Usiamo opzioni molto permissive dedicate, così il trigger
 *  scatta appena un pixel è in viewport. */
const COPYRIGHT_IO_OPTIONS: IntersectionObserverInit = {
  root: null,
  threshold: 0,
  rootMargin: "0px",
};

/** Fallback di sicurezza: se per qualsiasi motivo l'IO non scatta entro
 *  questo tempo (es. target in una fascia non osservabile, tab in background,
 *  ecc.) forziamo comunque il reveal così il contenuto non resta mai nascosto. */
const REVEAL_FALLBACK_MS = 1500;

interface AnimatedFooterProps {
  children: ReactNode;
}

/**
 * Wrapper client dedicato al footer. Osserva separatamente i tre gruppi
 * (pulsante CTA, colonne link, copyright) così ciascuno anima quando il
 * rispettivo blocco entra effettivamente in viewport — non in blocco quando
 * solo la parte alta del footer è visibile.
 *
 * Il wrapper usa `display: contents` per essere trasparente al layout flex
 * del `<footer>` che lo contiene: non introduce nessun nodo visibile.
 */
export default function AnimatedFooter({ children }: AnimatedFooterProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctaButton = root.querySelector<HTMLElement>(CTA_BUTTON_SELECTOR);
    const columns = Array.from(root.querySelectorAll<HTMLElement>(COLUMN_SELECTOR));
    const copyright = root.querySelector<HTMLElement>(COPYRIGHT_SELECTOR);

    const allItems = [ctaButton, ...columns, copyright].filter(
      (el): el is HTMLElement => el !== null,
    );
    if (allItems.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(allItems, { clearProps: "opacity,y" });
      return;
    }

    gsap.set(allItems, { opacity: 0, y: Y_FROM });

    const ios: IntersectionObserver[] = [];
    const fallbackTimers: number[] = [];

    const observeOnce = (
      target: HTMLElement,
      onInView: () => void,
      options: IntersectionObserverInit = IO_OPTIONS,
    ) => {
      let fired = false;
      const fire = () => {
        if (fired) return;
        fired = true;
        io.disconnect();
        onInView();
      };
      const io = new IntersectionObserver((entries) => {
        const e = entries[0];
        if (!e?.isIntersecting) return;
        fire();
      }, options);
      io.observe(target);
      ios.push(io);
      const timerId = window.setTimeout(fire, REVEAL_FALLBACK_MS);
      fallbackTimers.push(timerId);
    };

    if (ctaButton) {
      observeOnce(ctaButton, () => {
        gsap.to(ctaButton, {
          opacity: 1,
          y: 0,
          duration: DURATION_S,
          ease: EASE,
          delay: CTA_BUTTON_DELAY_S,
        });
      });
    }

    if (columns.length > 0) {
      const firstColumn = columns[0];
      if (firstColumn) {
        observeOnce(firstColumn, () => {
          gsap.to(columns, {
            opacity: 1,
            y: 0,
            duration: DURATION_S,
            ease: EASE,
            stagger: COLUMN_STAGGER_S,
          });
        });
      }
    }

    if (copyright) {
      observeOnce(
        copyright,
        () => {
          gsap.to(copyright, {
            opacity: 1,
            y: 0,
            duration: DURATION_S,
            ease: EASE,
          });
        },
        COPYRIGHT_IO_OPTIONS,
      );
    }

    return () => {
      ios.forEach((io) => io.disconnect());
      fallbackTimers.forEach((id) => window.clearTimeout(id));
      gsap.killTweensOf(allItems);
    };
  }, []);

  return (
    <div ref={rootRef} className="contents">
      {children}
    </div>
  );
}
