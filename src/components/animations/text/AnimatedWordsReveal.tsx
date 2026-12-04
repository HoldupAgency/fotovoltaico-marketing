"use client";

import { Fragment, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { tokenizeHeadlineForWords, type HeadlineToken } from "@/lib/headlineTokens";
import { WORD_REVEAL_IN, WORD_REVEAL_STAGGER } from "@/components/animations/text/wordRevealMotion";

export interface AnimatedWordsRevealProps {
  /** Same format as {@link parseHeadline}: `{italic}`, `[\\n]` line breaks */
  text: string;
  /** Applied to `[\\n]` breaks (e.g. responsive visibility) */
  brClassName?: string;
  className?: string;
  /** Rendered inline immediately after the headline tokens (e.g. rotating phrase) */
  children?: ReactNode;
  /**
   * Se true, l’animazione parte al primo ingresso in viewport (sezioni sotto la piega).
   * Default: anima al mount come l’hero.
   */
  whenInView?: boolean;
}

function renderToken(tok: HeadlineToken, i: number, brClassName?: string) {
  if (tok.t === "br") {
    return <br key={i} className={brClassName} />;
  }
  if (tok.t === "space") {
    return <Fragment key={i}>{tok.raw}</Fragment>;
  }
  return (
    <span key={i} className="inline-block overflow-visible align-baseline pb-[0.12em]">
      <span
        data-word-reveal
        className={tok.italic ? "font-instrument-serif-italic inline-block" : "inline-block"}
      >
        {tok.text}
      </span>
    </span>
  );
}

export default function AnimatedWordsReveal({
  text,
  brClassName,
  className,
  children,
  whenInView = false,
}: AnimatedWordsRevealProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const tokens = useMemo(() => tokenizeHeadlineForWords(text), [text]);

  useLayoutEffect(() => {
    const root = wrapRef.current;
    if (!root) return;

    const words = root.querySelectorAll<HTMLElement>("[data-word-reveal]");
    if (!words.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(words, { clearProps: "opacity,filter,y" });
      return;
    }

    const isHeroPath = !whenInView;

    const initial = {
      y: `${WORD_REVEAL_IN.yFromEm}em`,
      opacity: 0,
      filter: `blur(${WORD_REVEAL_IN.blurFromPx}px)`,
    };

    const runReveal = () => {
      gsap.to(words, {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: isHeroPath ? WORD_REVEAL_IN.duration : WORD_REVEAL_IN.duration + 0.18,
        stagger: {
          each: WORD_REVEAL_STAGGER,
          from: "start",
        },
        ease: isHeroPath ? WORD_REVEAL_IN.ease : "power4.out",
      });
    };

    gsap.set(words, initial);

    let io: IntersectionObserver | undefined;

    if (!whenInView) {
      runReveal();
    } else {
      io = new IntersectionObserver(
        (entries) => {
          const e = entries[0];
          if (!e?.isIntersecting) return;
          io?.disconnect();
          runReveal();
        },
        {
          root: null,
          threshold: 0.25,
          rootMargin: "0px 0px -12% 0px",
        },
      );
      io.observe(root);
    }

    return () => {
      io?.disconnect();
      gsap.killTweensOf(words);
      gsap.set(words, { clearProps: "opacity,filter,y" });
    };
  }, [text, whenInView]);

  return (
    <span ref={wrapRef} className={className}>
      {tokens.map((tok, i) => renderToken(tok, i, brClassName))}
      {children}
    </span>
  );
}
