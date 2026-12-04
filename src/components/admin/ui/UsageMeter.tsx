import { formatBytes, PLAN, type Usage, usageLevel } from "@/lib/admin/usage";

function Bar({ label, used, limit, detail }: { label: string; used: number; limit: number; detail?: string }) {
  const level = usageLevel(used, limit);
  const percent = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div className="bg-foreground flex flex-col gap-3 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-s-mono text-s-muted text-[11px] tracking-[0.14em] uppercase">{label}</span>
        <span className={`font-s-mono text-[11px] tracking-[0.1em] uppercase ${level === "ok" ? "text-background/60" : "text-accent"}`}>
          {level === "full" ? "Quasi pieno" : level === "warn" ? "Attenzione" : "Ok"}
        </span>
      </div>
      <p className="font-s-display text-background text-[28px] leading-none font-semibold tracking-[-0.03em]">
        {formatBytes(used)} <span className="text-background/40 text-[15px] font-normal">/ {formatBytes(limit)}</span>
      </p>
      <div className="bg-background/10 h-1.5 overflow-hidden rounded-full">
        <div className={`h-full rounded-full ${level === "ok" ? "bg-background/60" : "bg-accent"}`} style={{ width: `${Math.max(2, percent)}%` }} />
      </div>
      {detail && <p className="text-background/45 text-[13px]">{detail}</p>}
    </div>
  );
}

// Consumi Supabase rispetto al piano (lib/admin/usage.ts). Spazio e database sono esatti; il traffico mensile
// Supabase non lo espone: si controlla nella dashboard, che manda un'email quando si avvicina al limite.
export default function UsageMeter({ usage }: { usage: Usage | null }) {
  if (!usage) {
    return <p className="text-background/45 text-[14px]">Consumi non disponibili in questo momento.</p>;
  }
  return (
    <div>
      <div className="border-s-line bg-s-line grid gap-px overflow-hidden rounded-[20px] border md:grid-cols-3">
        <Bar
          label="Spazio file"
          used={usage.storageBytes}
          limit={PLAN.storageBytes}
          detail={`Video ${formatBytes(usage.videosBytes)} (${usage.videosCount}) · foto ${formatBytes(usage.imagesBytes)}`}
        />
        <Bar label="Database" used={usage.databaseBytes} limit={PLAN.databaseBytes} detail="Testi e impostazioni: occupano pochissimo." />
        <div className="bg-foreground flex flex-col gap-3 p-5">
          <span className="font-s-mono text-s-muted text-[11px] tracking-[0.14em] uppercase">Traffico mensile</span>
          <p className="font-s-display text-background text-[28px] leading-none font-semibold tracking-[-0.03em]">
            {formatBytes(PLAN.egressBytes)} <span className="text-background/40 text-[15px] font-normal">/ mese</span>
          </p>
          <p className="text-background/45 text-[13px]">
            Video e foto passano dalla cache di Vercel, quindi Supabase li serve una volta per file. Il dato esatto è in Supabase → Usage; arriva un’email all’80%.
          </p>
        </div>
      </div>
      <p className="text-background/40 mt-3 text-[13px]">
        Piano Supabase {PLAN.name}. Sopra il 95% di spazio i nuovi caricamenti si bloccano con un avviso: libera spazio eliminando contenuti e svuotando il cestino.
      </p>
    </div>
  );
}
