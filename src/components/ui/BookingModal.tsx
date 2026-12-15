"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { useBooking } from "@/context/BookingContext";
import AnimatedBookingModal from "@/components/animations/layout/AnimatedBookingModal";
import { CALL_TYPES, type CallType } from "@/lib/callTypes";
import type { Locale } from "@/lib/locales";
import type { Dictionary } from "@/lib/getDictionary";

interface TimeSlot {
  start: string;
  end: string;
}

type Step = "type" | "date" | "slot" | "form" | "confirm";

const STEP_ORDER: Step[] = ["type", "date", "slot", "form", "confirm"];

/* ─── Calendar helpers ─── */
function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  const d = new Date(year, month, 1).getDay();
  return d === 0 ? 6 : d - 1;
}

const MONTH_NAMES: Record<Locale, string[]> = {
  it: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

const DAY_NAMES: Record<Locale, string[]> = {
  it: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

export default function BookingModal({ dict }: { dict: Dictionary }) {
  const { isOpen, locale, closeBooking } = useBooking();
  const t = dict.booking;
  const loc = locale as Locale;

  const [step, setStep] = useState<Step>("type");
  const [selectedType, setSelectedType] = useState<CallType | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [meetLink, setMeetLink] = useState("");
  const [error, setError] = useState("");

  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setStep("type");
        setSelectedType(null);
        setSelectedDate(null);
        setSelectedSlot(null);
        setSlots([]);
        setFormName("");
        setFormEmail("");
        setFormPhone("");
        setFormMessage("");
        setMeetLink("");
        setError("");
      }, 500);
    }
  }, [isOpen]);

  const animateStepChange = useCallback((newStep: Step) => {
    const el = contentRef.current;
    if (!el) { setStep(newStep); return; }
    gsap.to(el, {
      opacity: 0, x: -20, duration: 0.15, ease: "power2.in",
      onComplete: () => {
        setStep(newStep);
        gsap.fromTo(el, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.2, ease: "power2.out" });
      },
    });
  }, []);

  const goBack = useCallback(() => {
    const idx = STEP_ORDER.indexOf(step);
    if (idx > 0) animateStepChange(STEP_ORDER[idx - 1]);
  }, [step, animateStepChange]);

  const handleDateSelect = useCallback(async (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedSlot(null);
    setLoadingSlots(true);
    setError("");
    animateStepChange("slot");

    try {
      const res = await fetch(`/api/booking/slots?date=${dateStr}&type=${selectedType!.id}`);
      const data = await res.json();
      setSlots(data.slots ?? []);
    } catch {
      setSlots([]);
      setError(t.error);
    } finally {
      setLoadingSlots(false);
    }
  }, [selectedType, animateStepChange, t.error]);

  const handleSubmit = useCallback(async () => {
    if (!selectedType || !selectedDate || !selectedSlot) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/booking/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          phone: formPhone,
          callType: selectedType.id,
          date: selectedDate,
          startTime: selectedSlot.start,
          endTime: selectedSlot.end,
          message: formMessage || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(res.status === 409 ? t.slotTaken : t.error);
        return;
      }

      setMeetLink(data.meetLink ?? "");
      animateStepChange("confirm");
    } catch {
      setError(t.error);
    } finally {
      setSubmitting(false);
    }
  }, [selectedType, selectedDate, selectedSlot, formName, formEmail, formPhone, formMessage, animateStepChange, t]);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const stepIndex = STEP_ORDER.indexOf(step);

  const stepLabels: Record<Step, string> = {
    type: t.stepType,
    date: t.stepDate,
    slot: t.stepSlot,
    form: t.stepForm,
    confirm: t.stepConfirm,
  };

  const HeadlineContent = () => (
    <h2 className="font-inter-tight-regular text-foreground text-[28px] leading-[1.15] sm:text-[32px] md:text-[36px] 2xl:text-[32px]">
      {t.headline.split("\n").map((line, i) => (
        <span key={i}>
          {line}
          {i < t.headline.split("\n").length - 1 && <br />}
        </span>
      ))}
      <br />
      <span className="font-instrument-serif-italic text-foreground">{t.headlineAccent}</span>
    </h2>
  );

  return (
    <AnimatedBookingModal>
      {/* Close button — always absolute top-right */}
      <button
        onClick={closeBooking}
        className="absolute top-5 right-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#e8e8e8] transition-colors hover:bg-[#ddd]"
        aria-label="Close"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M12 4L4 12M4 4l8 8" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Layout wrapper */}
      <div className="flex min-h-full flex-col 2xl:min-h-0 2xl:h-full 2xl:flex-row">

        {/* Left column — only visible at 2xl */}
        <div className="hidden 2xl:flex 2xl:w-[360px] 2xl:shrink-0 2xl:flex-col 2xl:justify-between 2xl:border-r 2xl:border-[#e8e8e8] 2xl:px-10 2xl:py-10">
          <div className="flex flex-col gap-6">
            <HeadlineContent />
            <div className="flex items-center gap-2">
              <span className="font-satoshi text-foreground/30 text-[13px]">
                {stepIndex + 1} / {STEP_ORDER.length}
              </span>
              <span className="font-satoshi text-foreground/60 text-[13px]">
                {stepLabels[step]}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-satoshi text-foreground/40 text-[12px]">{t.contactLabel}</span>
            <a
              href={`mailto:${t.contactEmail}`}
              className="font-satoshi text-foreground/60 hover:text-foreground text-[13px] underline underline-offset-4 transition-colors"
            >
              {t.contactEmail}
            </a>
          </div>
        </div>

        {/* Right column — main content */}
        <div className="flex flex-1 flex-col 2xl:overflow-hidden">

          {/* Headline — hidden at 2xl (shown in left column instead).
              `pt-20` lascia ~80px di aria sotto la X (top-5, h-10 → bottom 60px)
              così headline e sezioni sottostanti non vengono mai coperte. */}
          <div className="px-8 pt-20 pb-8 md:px-10 2xl:hidden">
            <HeadlineContent />
          </div>

          {/* Content area — scrollable. Al 2xl la headline è nella colonna di
              sinistra: qui l'area step comincia in alto → serve pt-20 per non
              finire sotto la X. */}
          <div ref={contentRef} className="flex-1 overflow-y-auto px-8 pb-6 md:px-10 2xl:px-10 2xl:pt-20 2xl:pb-8">
          {/* ─── Step: Type ─── */}
          {step === "type" && (
            <div className="flex flex-col gap-3">
              {CALL_TYPES.map((ct) => (
                <button
                  key={ct.id}
                  onClick={() => { setSelectedType(ct); animateStepChange("date"); }}
                  className="group flex flex-col gap-1 rounded-xl border border-[#e0e0e0] bg-[#f5f5f5] p-5 text-left transition-all duration-200 hover:border-[#ccc] hover:bg-[#eee]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-inter-tight-regular text-foreground text-[15px]">
                      {ct.label[loc]}
                    </span>
                    <span className="font-satoshi text-foreground/40 text-[13px]">
                      {ct.duration} {t.duration}
                    </span>
                  </div>
                  <span className="font-satoshi text-foreground/50 text-[13px]">
                    {ct.description[loc]}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* ─── Step: Date (Calendar) ─── */}
          {step === "date" && (
            <div className="flex flex-col">
              <div className="mb-5 flex items-center justify-between">
                <button
                  onClick={() => {
                    if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); }
                    else setCalMonth(calMonth - 1);
                  }}
                  className="text-foreground/40 hover:text-foreground flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[#f0f0f0]"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="font-inter-tight-regular text-foreground text-[15px]">
                  {MONTH_NAMES[loc][calMonth]} {calYear}
                </span>
                <button
                  onClick={() => {
                    if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); }
                    else setCalMonth(calMonth + 1);
                  }}
                  className="text-foreground/40 hover:text-foreground flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[#f0f0f0]"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <div className="mb-2 grid grid-cols-7 gap-1">
                {DAY_NAMES[loc].map((d) => (
                  <div key={d} className="font-satoshi text-foreground/30 text-center text-[12px]">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: getFirstDayOfWeek(calYear, calMonth) }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: getDaysInMonth(calYear, calMonth) }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const d = new Date(calYear, calMonth, day);
                  const dow = d.getDay();
                  const isWeekend = dow === 0 || dow === 6;
                  const isPast = dateStr < todayStr;
                  const disabled = isWeekend || isPast;
                  const isSelected = selectedDate === dateStr;

                  return (
                    <button
                      key={day}
                      disabled={disabled}
                      onClick={() => handleDateSelect(dateStr)}
                      className={`font-satoshi rounded-xl py-2.5 text-center text-[14px] transition-all duration-150
                        ${disabled
                          ? "text-foreground/15 cursor-not-allowed"
                          : isSelected
                            ? "bg-foreground text-background cursor-pointer"
                            : "text-foreground hover:bg-foreground hover:text-background cursor-pointer"
                        }
                      `}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─── Step: Slot ─── */}
          {step === "slot" && (
            <div className="flex flex-col gap-3">
              {loadingSlots ? (
                <p className="font-inter-tight text-foreground/50 py-12 text-center text-[14px]">{t.loading}</p>
              ) : slots.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-12">
                  <p className="font-inter-tight text-foreground/50 text-center text-[14px]">{t.noSlots}</p>
                  <button onClick={goBack} className="font-satoshi text-foreground text-[14px] underline underline-offset-4">
                    {t.back}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((slot) => {
                    const isSelected = selectedSlot?.start === slot.start;
                    return (
                      <button
                        key={slot.start}
                        onClick={() => { setSelectedSlot(slot); animateStepChange("form"); }}
                        className={`font-satoshi rounded-xl border py-3.5 text-center text-[14px] transition-all duration-150
                          ${isSelected
                            ? "bg-foreground text-background border-foreground"
                            : "text-foreground/70 border-[#e0e0e0] hover:border-foreground hover:text-foreground"
                          }
                        `}
                      >
                        {slot.start}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─── Step: Form ─── */}
          {step === "form" && (
            <div className="flex flex-col gap-5">
              {/* Summary pill */}
              <div className="flex items-center gap-3">
                <span className="font-satoshi rounded-full bg-[#f0f0f0] px-4 py-2 text-[13px] text-foreground/70">
                  {selectedType?.label[loc]} · {selectedDate} · {selectedSlot?.start}
                </span>
              </div>

              {/* Name + Email + Phone */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label className="font-inter-tight-regular text-foreground text-[14px]">{t.nameLabel}</label>
                  <input
                    type="text"
                    placeholder={t.namePlaceholder}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="font-satoshi text-foreground placeholder:text-foreground/30 rounded-xl border border-[#e0e0e0] bg-[#f5f5f5] px-4 py-3.5 text-[14px] outline-none transition-colors focus:border-[#aaa]"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-inter-tight-regular text-foreground text-[14px]">{t.emailLabel}</label>
                  <input
                    type="email"
                    placeholder={t.emailPlaceholder}
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="font-satoshi text-foreground placeholder:text-foreground/30 rounded-xl border border-[#e0e0e0] bg-[#f5f5f5] px-4 py-3.5 text-[14px] outline-none transition-colors focus:border-[#aaa]"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label className="font-inter-tight-regular text-foreground text-[14px]">{t.phoneLabel}</label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder={t.phonePlaceholder}
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="font-satoshi text-foreground placeholder:text-foreground/30 rounded-xl border border-[#e0e0e0] bg-[#f5f5f5] px-4 py-3.5 text-[14px] outline-none transition-colors focus:border-[#aaa]"
                  />
                </div>
              </div>

              {/* Message */}
              <div className="flex flex-col gap-2">
                <label className="font-inter-tight-regular text-foreground text-[14px]">{t.messageLabel}</label>
                <textarea
                  placeholder={t.messagePlaceholder}
                  value={formMessage}
                  onChange={(e) => setFormMessage(e.target.value)}
                  rows={5}
                  className="font-satoshi text-foreground placeholder:text-foreground/30 resize-none rounded-xl border border-[#e0e0e0] bg-[#f5f5f5] px-4 py-3.5 text-[14px] outline-none transition-colors focus:border-[#aaa]"
                />
              </div>

              {error && (
                <p className="font-inter-tight text-[13px] text-red-500">{error}</p>
              )}
            </div>
          )}

          {/* ─── Step: Confirm ─── */}
          {step === "confirm" && (
            <div className="flex flex-col items-center gap-5 py-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f5e9]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path d="M5 13l4 4L19 7" stroke="#2e7d32" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <p className="font-inter-tight text-foreground text-[18px] font-medium">{t.confirmed}</p>

              {meetLink && (
                <div className="w-full rounded-xl bg-[#f5f5f5] p-5">
                  <p className="font-inter-tight text-foreground/40 mb-1 text-[12px]">{t.meetLink}</p>
                  <a
                    href={meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-satoshi text-foreground text-[14px] break-all underline underline-offset-4"
                  >
                    {meetLink}
                  </a>
                </div>
              )}

              <button
                onClick={closeBooking}
                className="font-satoshi text-foreground/50 hover:text-foreground mt-3 text-[14px] transition-colors"
              >
                {t.close}
              </button>
            </div>
          )}
          </div>

          {/* Bottom bar — sticky */}
          {step !== "confirm" && (
            <div className="mt-auto border-t border-[#e8e8e8] px-8 py-5 md:px-10 2xl:px-10">
              <div className="flex items-center justify-between">
                {/* Left side: back or contact email (contact email hidden at 2xl, shown in left column) */}
                <div className="flex items-center gap-2">
                  {stepIndex > 0 ? (
                    <button
                      onClick={goBack}
                      className="font-satoshi text-foreground/40 hover:text-foreground flex items-center gap-1.5 text-[13px] transition-colors"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M9 1L3 7l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {t.back}
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 2xl:hidden">
                      <span className="font-satoshi text-foreground/40 text-[13px]">{t.contactLabel}</span>
                      <a href={`mailto:${t.contactEmail}`} className="font-satoshi text-foreground/60 hover:text-foreground text-[13px] underline underline-offset-4 transition-colors">
                        {t.contactEmail}
                      </a>
                    </div>
                  )}
                </div>

                {/* Right side: submit button (only on form step) */}
                {step === "form" && (
                  <button
                    onClick={handleSubmit}
                    disabled={!formName || !formEmail || !formPhone.trim() || submitting}
                    className="font-satoshi bg-accent text-background flex items-center gap-2 rounded-full px-6 py-3 text-[14px] font-medium transition-opacity duration-200 hover:opacity-90 disabled:opacity-40"
                  >
                    {submitting ? t.loading : t.submit}
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AnimatedBookingModal>
  );
}
