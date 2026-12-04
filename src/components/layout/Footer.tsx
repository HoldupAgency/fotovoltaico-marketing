import Image from "next/image";
import BookingButton from "@/components/ui/BookingButton";
import AnimatedWordsReveal from "@/components/animations/text/AnimatedWordsReveal";
import AnimatedFooter from "@/components/animations/layout/AnimatedFooter";
import type { Dictionary } from "@/lib/getDictionary";
import type { Locale } from "@/lib/locales";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

const SOCIAL_ICONS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/holdup_agency.it?igsh=cm11NmkyZGwzendm",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/1J85Vacmeg/?mibextid=wwXIfr",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@holdup_agency.it?_r=1&_t=ZN-95a3leNPaq6",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
];

export default function Footer({ locale, dict }: FooterProps) {
  const { footer } = dict;

  return (
    <footer className="bg-foreground flex w-full flex-col px-6 pt-16 pb-8 md:px-8 md:pt-24">
      <AnimatedFooter>
        {/* CTA Section — centered */}
        <div className="mx-auto flex w-full max-w-[1300px] flex-col items-center text-center 2xl:max-w-[1650px] 2xl:gap-6">
          <h2 className="font-inter-tight-regular text-background [text-wrap:balance] max-w-full text-[24px] leading-[1.1] break-words sm:text-[32px] sm:leading-none md:text-[38px] lg:text-[40px] 2xl:text-[45px] [&_.font-instrument-serif-italic]:text-[26px] sm:[&_.font-instrument-serif-italic]:text-[34px] md:[&_.font-instrument-serif-italic]:text-[40px] lg:[&_.font-instrument-serif-italic]:text-[42px] 2xl:[&_.font-instrument-serif-italic]:text-[47px]">
            <AnimatedWordsReveal text={footer.headline} whenInView />
          </h2>
          <div data-footer-cta className="mt-6">
            <BookingButton
              label={footer.cta}
              bgColor="var(--color-accent)"
              textColor="var(--color-background)"
              circleColor="var(--color-foreground)"
              arrowColor="var(--color-background)"
            />
          </div>
        </div>

        {/* Separator */}
        <div className="bg-background/10 mx-auto mt-14 mb-12 h-px w-full max-w-[1300px] md:mt-20 md:mb-14 2xl:max-w-[1650px]" />

        {/* Links grid */}
        <div className="mx-auto grid w-full max-w-[1300px] grid-cols-2 gap-10 sm:gap-12 xl:flex xl:flex-row xl:justify-between xl:gap-8 2xl:max-w-[1650px]">
          {/* 1) Logo + social icons */}
          <div data-footer-column className="col-span-2 flex min-w-0 flex-col gap-6 sm:col-span-1">
            <a href={`/${locale}`}>
              <Image
                src="/img/brand/fvm-logo-orizzontale-colore-su-scuro.svg"
                alt="Fotovoltaico Marketing"
                width={911}
                height={163}
                className="h-[44px] w-auto"
              />
            </a>
            <div className="flex items-center gap-3">
              {SOCIAL_ICONS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="border-background/20 text-background hover:border-background/50 flex h-[36px] w-[36px] items-center justify-center rounded-full border transition-colors duration-200"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* 2) About Us */}
          <div data-footer-column className="col-span-2 flex min-w-0 flex-col gap-4 sm:col-span-1">
            <span className="font-inter-tight-regular text-background/40 text-[12px] tracking-wider">
              {footer.aboutUs.title}
            </span>
            <nav className="flex flex-col gap-4">
              {footer.aboutUs.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-satoshi text-background/60 hover:text-background max-w-full text-[14px] leading-relaxed break-words whitespace-pre-line [overflow-wrap:anywhere] transition-colors duration-200 xl:max-w-[260px]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* 3) Pages */}
          <div data-footer-column className="flex min-w-0 flex-col gap-4">
            <span className="font-inter-tight-regular text-background/40 text-[12px] tracking-wider">
              {footer.pages.title}
            </span>
            <nav className="flex flex-col gap-2.5">
              {footer.pages.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-satoshi text-background/60 hover:text-background max-w-full text-[14px] break-words transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* 4) Seguici su */}
          <div data-footer-column className="flex min-w-0 flex-col gap-4">
            <span className="font-inter-tight-regular text-background/40 text-[12px] tracking-wider">
              {footer.social.title}
            </span>
            <nav className="flex flex-col gap-2.5">
              {footer.social.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-satoshi text-background/60 hover:text-background max-w-full text-[14px] break-words transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Copyright */}
        <div className="bg-background/10 mx-auto mt-12 h-px w-full max-w-[1300px] md:mt-14 2xl:max-w-[1650px]" />
        <div
          data-footer-copyright
          className="mx-auto mt-6 flex w-full max-w-[1300px] flex-col items-center gap-3 sm:gap-4 2xl:max-w-[1650px]"
        >
          <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="font-inter-tight text-background/60 text-center text-[12px] break-words sm:text-left sm:text-[13px]">
              {footer.copyright}
            </p>
            <nav
              aria-label="Legal"
              className="flex items-center gap-3 text-[12px] sm:text-[13px]"
            >
              {footer.legal.links.map((link, i) => (
                <span key={link.label} className="flex items-center gap-3">
                  {i > 0 && (
                    <span aria-hidden className="bg-background/25 h-[12px] w-px" />
                  )}
                  <a
                    href={link.href}
                    className="font-inter-tight text-background/60 hover:text-background transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </span>
              ))}
            </nav>
          </div>
        </div>
      </AnimatedFooter>
    </footer>
  );
}
