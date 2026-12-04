"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/getDictionary";
import type { Locale } from "@/lib/locales";
import CookieBanner from "@/components/ui/CookieBanner";
import CookieManagerButton from "@/components/ui/CookieManagerButton";

export default function CookieConsentRoot() {
  const [pack, setPack] = useState<{
    locale: Locale;
    cookies: Dictionary["cookies"];
  } | null>(null);

  useEffect(() => {
    const locale: Locale = document.documentElement.lang?.toLowerCase().startsWith("en")
      ? "en"
      : "it";
    const load =
      locale === "en" ? import("../../../locales/en.json") : import("../../../locales/it.json");
    void load.then((mod) => {
      setPack({ locale, cookies: (mod.default as Dictionary).cookies });
    });
  }, []);

  if (!pack) return null;

  return (
    <>
      <CookieBanner locale={pack.locale} cookies={pack.cookies} />
      <CookieManagerButton managerAria={pack.cookies.managerAria} />
    </>
  );
}
