"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";

interface RevealProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Anima i figli diretti in sequenza invece del blocco intero */
  stagger?: boolean;
  delay?: number;
}

/**
 * Fade-up all'ingresso in viewport (stessa logica IntersectionObserver
 * di AnimatedWordsReveal, così il ritmo resta coerente col sito principale).
 */
export default function Reveal({ children, className, as: Tag = "div", stagger = false, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = stagger ? Array.from(el.children) : [el];
    gsap.set(targets, { y: 36, opacity: 0 });

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        gsap.to(targets, {
          y: 0,
          opacity: 1,
          duration: 1.1,
          delay,
          ease: "expo.out",
          stagger: stagger ? 0.08 : 0,
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      gsap.killTweensOf(targets);
      gsap.set(targets, { clearProps: "opacity,transform" });
    };
  }, [stagger, delay]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
