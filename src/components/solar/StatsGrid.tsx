"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
export interface StatItem {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

/** Griglia numeri con contatore all'ingresso in viewport */
export default function StatsGrid({ stats }: { stats: StatItem[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nums = Array.from(root.querySelectorAll<HTMLElement>("[data-count]"));
    nums.forEach((n) => (n.textContent = "0"));

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        nums.forEach((n, i) => {
          const target = Number(n.dataset.count);
          const o = { v: 0 };
          gsap.to(o, {
            v: target,
            duration: 1.8,
            delay: i * 0.1,
            ease: "power3.out",
            onUpdate: () => {
              n.textContent = String(Math.round(o.v));
            },
          });
        });
      },
      { threshold: 0.3 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="border-s-line bg-s-line grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border lg:grid-cols-4">
      {stats.map((s, i) => (
        <div key={s.label} className="bg-foreground relative flex min-h-[200px] flex-col justify-between gap-8 p-5 md:min-h-[280px] md:p-8">
          <span className="font-s-mono text-s-muted text-[11px]">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <p className="font-s-display text-background flex items-baseline text-[56px] leading-[0.9] font-semibold tracking-[-0.05em] md:text-[88px] 2xl:text-[110px]">
              {s.prefix}
              <span data-count={s.value}>{s.value}</span>
              {s.suffix && <span className="text-accent ml-1 text-[0.55em]">{s.suffix}</span>}
            </p>
            <p className="text-background/65 mt-3 text-[14px] leading-snug md:text-[15px]">{s.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
