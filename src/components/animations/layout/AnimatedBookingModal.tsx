"use client";

import { useRef, useEffect, type ReactNode } from "react";
import gsap from "gsap";
import { useBooking } from "@/context/BookingContext";

const MD_QUERY = "(min-width: 768px)";
const TWO_XL_QUERY = "(min-width: 1920px)";

export default function AnimatedBookingModal({ children }: { children: ReactNode }) {
  const { isOpen, closeBooking } = useBooking();
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay || !panel) return;

    const is2xl = window.matchMedia(TWO_XL_QUERY).matches;
    const isDesktop = window.matchMedia(MD_QUERY).matches;

    if (isOpen) {
      document.body.style.overflow = "hidden";
      gsap.set(overlay, { display: "flex" });
      gsap.to(overlay, { opacity: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" });

      if (is2xl) {
        gsap.fromTo(
          panel,
          { x: "0%", y: "100%" },
          { x: "0%", y: "0%", duration: 0.5, ease: "power3.out", overwrite: "auto" },
        );
      } else if (isDesktop) {
        gsap.fromTo(
          panel,
          { x: "100%", y: "0%" },
          { x: "0%", y: "0%", duration: 0.5, ease: "power3.out", overwrite: "auto" },
        );
      } else {
        gsap.fromTo(
          panel,
          { x: "0%", y: "100%" },
          { x: "0%", y: "0%", duration: 0.45, ease: "power3.out", overwrite: "auto" },
        );
      }
    } else {
      if (is2xl || !isDesktop) {
        gsap.to(panel, { x: "0%", y: "100%", duration: 0.4, ease: "power3.in", overwrite: "auto" });
      } else {
        gsap.to(panel, { x: "100%", y: "0%", duration: 0.4, ease: "power3.in", overwrite: "auto" });
      }
      gsap.to(overlay, {
        opacity: 0,
        duration: 0.3,
        delay: 0.15,
        ease: "power2.in",
        overwrite: "auto",
        onComplete: () => {
          gsap.set(overlay, { display: "none" });
          document.body.style.overflow = "";
        },
      });
    }

    /** Cleanup difensivo: se il componente smonta mentre la modale è aperta
     *  (es. navigazione via router prima del completamento dell'animazione di
     *  chiusura), killiamo i tween attivi e ripristiniamo `body.overflow` per
     *  non lasciare la pagina lockata. */
    return () => {
      gsap.killTweensOf([overlay, panel]);
      if (isOpen) {
        document.body.style.overflow = "";
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const panel = panelRef.current;
    if (!panel) return;

    const mql = window.matchMedia(MD_QUERY);
    const handleChange = () => {
      gsap.set(panel, { x: "0%", y: "0%" });
    };
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, [isOpen]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[110] hidden"
      style={{ opacity: 0, backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={(e) => { if (e.target === e.currentTarget) closeBooking(); }}
    >
      <div
        ref={panelRef}
        className="bg-background absolute inset-0 flex flex-col overflow-y-auto md:inset-y-8 md:right-8 md:left-auto md:w-[520px] md:rounded-2xl md:shadow-2xl 2xl:top-auto 2xl:bottom-8 2xl:left-0 2xl:right-0 2xl:mx-auto 2xl:w-full 2xl:max-w-[1300px] 2xl:h-[44vh] 2xl:rounded-[14px] 2xl:overflow-hidden 2xl:shadow-[0_-20px_60px_rgba(0,0,0,0.12)]"
        style={{ transform: "translate(0%, 100%)" }}
      >
        {children}
      </div>
    </div>
  );
}
