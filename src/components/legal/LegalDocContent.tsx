"use client";

import { useCallback, useEffect, useState } from "react";
import type { CookiesLegalPage } from "@/lib/getDictionary";
import Container from "@/components/layout/Container";

interface LegalDocContentProps {
  doc: CookiesLegalPage;
}

export default function LegalDocContent({ doc }: LegalDocContentProps) {
  const { sections, title, subtitle, lastUpdate, sidebarTitle } = doc;
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const sectionIds = sections.map((s) => s.id);

    const onScroll = () => {
      const pos = window.scrollY + 120;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const id = sectionIds[i];
        const el = document.getElementById(id);
        if (el && el.offsetTop <= pos) {
          setActiveId(id);
          break;
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({ top: el.offsetTop - 96, behavior: "smooth" });
    }
  }, []);

  return (
    <div className="bg-background min-h-screen pb-24">
      <div className="bg-foreground h-[75px] w-full shrink-0" aria-hidden />
      <div className="pt-10 md:pt-14">
        <Container>
          <div className="flex gap-8 lg:gap-12">
            <aside className="sticky top-24 hidden w-64 shrink-0 self-start lg:block">
              <nav className="border-foreground/10 rounded-xl border bg-foreground/[0.03] p-4">
                <h2 className="font-inter-tight-regular text-foreground/50 mb-3 px-3 text-xs tracking-wider uppercase">
                  {sidebarTitle}
                </h2>
                <ul className="space-y-1">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => scrollTo(s.id)}
                        className={`font-satoshi w-full rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                          activeId === s.id
                            ? "bg-accent text-background font-medium"
                            : "text-foreground/60 hover:bg-foreground/5"
                        }`}
                      >
                        {s.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            <div className="min-w-0 flex-1 space-y-12">
              <header>
                <h1 className="font-inter-tight-regular text-foreground mb-3 text-3xl md:text-4xl lg:text-5xl">
                  {title}
                </h1>
                <p className="text-foreground/70 text-base leading-relaxed md:text-lg">{subtitle}</p>
                <p className="text-foreground/45 mt-4 text-sm">{lastUpdate}</p>
              </header>

              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-28 space-y-4">
                  <h2 className="font-inter-tight-regular text-foreground text-2xl">{section.title}</h2>
                  {section.paragraphs.map((p, i) => (
                    <p
                      key={i}
                      className="text-foreground/75 text-sm leading-relaxed md:text-[15px]"
                    >
                      {p}
                    </p>
                  ))}
                  {section.subsections?.map((sub, j) => (
                    <div
                      key={j}
                      className="border-foreground/10 mt-4 space-y-3 rounded-xl border p-5 first:mt-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="font-inter-tight-regular text-foreground text-lg">{sub.title}</h3>
                        {sub.badge ? (
                          <span className="bg-foreground/10 text-foreground/55 font-satoshi rounded-full px-2.5 py-0.5 text-xs">
                            {sub.badge}
                          </span>
                        ) : null}
                      </div>
                      {sub.subtitle ? (
                        <p className="text-foreground/55 text-xs">{sub.subtitle}</p>
                      ) : null}
                      {sub.paragraphs?.map((p, k) => (
                        <p key={k} className="text-foreground/70 text-sm leading-relaxed">
                          {p}
                        </p>
                      ))}
                      {sub.bullets ? (
                        <ul className="text-foreground/70 list-inside list-disc space-y-1 text-sm">
                          {sub.bullets.map((b, k) => (
                            <li key={k}>{b}</li>
                          ))}
                        </ul>
                      ) : null}
                      {sub.links ? (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                          {sub.links.map((link) => (
                            <a
                              key={link.href + link.label}
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent text-sm hover:underline"
                            >
                              {link.label}
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </section>
              ))}
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
}
