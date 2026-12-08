import { useLocketProtocol } from "@/hooks/useLocketProtocol";

const fmt = (n: number) => Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(n);

export function ProtocolStats() {
  const { stats } = useLocketProtocol();
  const s = stats.data;
  const items = [
    ["Total locked", s ? `${fmt(s.totalLocked)}` : "—", "$LOCKET"],
    ["GRAM distributed", s ? fmt(s.totalGramDistributed) : "—", "GRAM"],
    ["Hearts locked", s ? fmt(s.lockers) : "—", "holders"],
    ["Reward rate", s ? (s.gramPerLocketDay * 1000).toFixed(2) : "—", "GRAM / 1k / day"],
  ] as const;
  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map(([label, value, unit]) => (
        <div key={label} className="glass rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
          <p className="text-[11px] text-muted-foreground">{unit}</p>
        </div>
      ))}
    </div>
  );
}
