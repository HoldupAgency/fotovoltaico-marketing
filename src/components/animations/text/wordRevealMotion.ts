/**
 * Shared motion for {@link AnimatedWordsReveal} and {@link AnimatedHeroTyping}
 * so headline and rotating text feel consistent.
 */
export const WORD_REVEAL_IN = {
  duration: 1.08,
  blurFromPx: 16,
  yFromEm: 0.88,
  ease: "power2.out",
} as const;

export const WORD_REVEAL_STAGGER = 0.11;

export const WORD_REVEAL_OUT = {
  duration: 0.55,
  blurPx: 16,
  /** Exit drifts slightly down while blurring */
  yEm: 0.42,
  ease: "power2.in",
} as const;

/** Pause on each rotating phrase before transitioning to the next */
export const HERO_ROTATING_HOLD_S = 2.8;

/**
 * Dopo che l’ultima parola fissa (es. "regole") **inizia** a comparire, aspetta solo questa
 * frazione di {@link WORD_REVEAL_IN.duration} prima dell’intro del rotatore.
 * (Prima era ~1× duration = troppo tardi; valori bassi = entrata molto più anticipata.)
 */
export const HERO_ROTATING_INTRO_LAST_WORD_REVEAL_FRACTION = 0.2;
