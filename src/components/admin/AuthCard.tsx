import Image from "next/image";
import type { ReactNode } from "react";

// Cornice di accesso, password dimenticata e nuova password: card al centro, con griglia e glow come Holdup Solar.
export default function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-12">
      <div className="s-grid-squares" aria-hidden />
      <div className="s-glow -right-40 -bottom-40 h-[520px] w-[520px] opacity-70" aria-hidden />
      <div className="border-s-line bg-s-surface/90 relative w-full max-w-md rounded-[24px] border p-8 backdrop-blur md:p-10">
        <Image src="/img/brand/fvm-logo-orizzontale-colore-su-scuro.svg" alt="Fotovoltaico Marketing" width={911} height={163} className="h-[40px] w-auto" />
        <h1 className="text-background mt-8 mb-8 text-[40px] leading-none">{title}</h1>
        {children}
      </div>
    </main>
  );
}
