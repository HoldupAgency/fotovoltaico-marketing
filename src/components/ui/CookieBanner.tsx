"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useConsent } from "@/context/ConsentContext";
import type { Dictionary } from "@/lib/getDictionary";

type CookiesDict = Dictionary["cookies"];

interface CookieBannerProps {
  locale: string;
  cookies: CookiesDict;
}

export default function CookieBanner({ locale, cookies }: CookieBannerProps) {
  const {
    showBanner,
    preferencesOpen,
    openPreferences,
    closePreferences,
    acceptAll,
    rejectAll,
    saveMarketingPreference,
    marketingAccepted,
    hydrated,
  } = useConsent();

  const [renderBanner, setRenderBanner] = useState(false);
  /** null = usa `marketingAccepted` del consenso salvato; altrimenti bozza utente nel modal. */
  const [marketingDraft, setMarketingDraft] = useState<boolean | null>(null);
  const marketingToggleValue = marketingDraft ?? marketingAccepted;

  const bannerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const policyHref = `/${locale}/cookie-policy`;

  useEffect(() => {
    if (!showBanner) return;
    const id = requestAnimationFrame(() => setRenderBanner(true));
    return () => cancelAnimationFrame(id);
  }, [showBanner]);

  useLayoutEffect(() => {
    const el = bannerRef.current;
    if (!el || !renderBanner) return;
    if (showBanner) {
      gsap.fromTo(
        el,
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" },
      );
    }
  }, [renderBanner, showBanner]);

  useEffect(() => {
    const el = bannerRef.current;
    if (!el || !renderBanner || showBanner) return;
    gsap.to(el, {
      y: 100,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      overwrite: "auto",
      onComplete: () => setRenderBanner(false),
    });
  }, [showBanner, renderBanner]);

  useEffect(() => {
    if (preferencesOpen) return;
    const id = requestAnimationFrame(() => setMarketingDraft(null));
    return () => cancelAnimationFrame(id);
  }, [preferencesOpen]);

  useLayoutEffect(() => {
    if (!preferencesOpen) return;
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay || !panel) return;

    document.body.style.overflow = "hidden";
    gsap.fromTo(
      overlay,
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" },
    );
    gsap.fromTo(
      panel,
      { scale: 0.92, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, ease: "power3.out", overwrite: "auto" },
    );

    return () => {
      gsap.killTweensOf([overlay, panel]);
      document.body.style.overflow = "";
    };
  }, [preferencesOpen]);

  if (!hydrated) return null;

  const { banner, modal } = cookies;

  return (
    <>
      {renderBanner && (
        <div
          ref={bannerRef}
          className="font-inter-tight fixed right-0 bottom-0 left-0 z-[130] px-4 pb-4 md:px-6 md:pb-6"
          style={{ opacity: showBanner ? undefined : 0 }}
          role="region"
          aria-label={banner.title}
        >
          <div className="border-background/10 bg-foreground mx-auto max-w-[1240px] rounded-2xl border p-6 shadow-2xl md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <h3 className="font-inter-tight-regular text-background mb-2 text-lg md:text-xl">
                  {banner.title}
                </h3>
                <p className="text-background/70 text-sm leading-relaxed md:text-[15px]">
                  {banner.description}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:ml-6 md:shrink-0">
                <div className="flex gap-3 sm:contents">
                  <button
                    type="button"
                    onClick={rejectAll}
                    className="border-background/20 text-background hover:bg-background/10 font-satoshi w-1/2 rounded-[12px] border px-4 py-3 text-[14px] font-medium transition-colors sm:w-auto sm:px-6"
                  >
                    {banner.reject}
                  </button>
                  <button
                    type="button"
                    onClick={openPreferences}
                    className="border-background/20 text-background hover:bg-background/10 font-satoshi w-1/2 rounded-[12px] border px-4 py-3 text-[14px] font-medium transition-colors sm:w-auto sm:px-6"
                  >
                    {banner.manage}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="bg-accent text-background font-satoshi hover:opacity-90 w-full rounded-[12px] px-6 py-3 text-[14px] font-medium transition-opacity sm:w-auto"
                >
                  {banner.acceptAll}
                </button>
              </div>
            </div>
            <div className="border-background/10 mt-4 border-t pt-4">
              <p className="text-background/50 font-inter-tight text-xs leading-relaxed">
                {banner.privacyText}{" "}
                <a href={policyHref} className="text-accent hover:underline">
                  {banner.cookiePolicyLabel}
                </a>
              </p>
            </div>
          </div>
        </div>
      )}

      {preferencesOpen && (
      <div
        ref={overlayRef}
        className="font-inter-tight fixed inset-0 z-[140] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        style={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closePreferences();
        }}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          className="border-background/10 bg-background flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
          style={{ opacity: 0, transform: "scale(0.92)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <h2
                id="cookie-modal-title"
                className="font-inter-tight-regular text-foreground text-xl md:text-2xl"
              >
                {modal.title}
              </h2>
              <button
                type="button"
                onClick={closePreferences}
                className="text-foreground/50 hover:text-foreground shrink-0 text-2xl leading-none"
                aria-label={modal.closeAria}
              >
                ×
              </button>
            </div>

            <div className="border-foreground/10 bg-foreground/[0.04] mb-6 rounded-xl border p-4">
              <h3 className="font-inter-tight-regular text-foreground mb-2 text-lg">
                {modal.introTitle}
              </h3>
              <p className="text-foreground/70 text-sm leading-relaxed">
                {modal.introText}{" "}
                <a href={policyHref} className="text-accent font-medium hover:underline">
                  {modal.introLinkLabel}
                </a>
              </p>
            </div>

            <div className="border-foreground/10 mb-6 space-y-6 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-inter-tight-regular text-foreground text-lg">
                  {modal.functionalTitle}
                </h3>
                <span className="bg-foreground/10 text-foreground/60 font-satoshi rounded-full px-3 py-1 text-xs font-medium">
                  {modal.functionalStatus}
                </span>
              </div>
              <p className="text-foreground/70 text-sm leading-relaxed">
                {modal.functionalDescription}
              </p>
            </div>

            <div className="border-foreground/10 space-y-4 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-inter-tight-regular text-foreground text-lg">
                  {modal.marketingTitle}
                </h3>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={marketingToggleValue}
                    onChange={(e) => setMarketingDraft(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="peer-focus-visible:ring-accent relative inline-block h-6 w-11 shrink-0 rounded-full bg-foreground/25 peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-background after:transition-transform after:content-[''] peer-checked:bg-accent peer-checked:after:translate-x-[18px]" />
                </label>
              </div>
              <p className="text-foreground/70 text-sm leading-relaxed">
                {modal.marketingDescription}
              </p>
            </div>
          </div>

          <div className="border-foreground/10 flex flex-col gap-3 border-t bg-background p-6 md:px-8 md:pb-8">
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  saveMarketingPreference(false);
                }}
                className="border-foreground/20 text-foreground hover:bg-foreground/5 font-satoshi w-full rounded-[12px] border px-6 py-3 text-[14px] font-medium transition-colors sm:w-auto"
              >
                {modal.rejectAll}
              </button>
              <button
                type="button"
                onClick={() => saveMarketingPreference(marketingToggleValue)}
                className="bg-accent text-background font-satoshi hover:opacity-90 w-full rounded-[12px] px-6 py-3 text-[14px] font-medium transition-opacity sm:w-auto"
              >
                {modal.savePreferences}
              </button>
            </div>
          </div>
        </div>
      </div>
      )}
    </>
  );
}
