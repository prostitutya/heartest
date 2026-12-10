import { Lock } from "lucide-react";
import { useHeartGate } from "@/hooks/useHeartGate";
import { useLocketProtocol } from "@/hooks/useLocketProtocol";
import { AmountCard } from "./AmountCard";

export function LocketLocker() {
  const { lock, position, demo } = useLocketProtocol();
  const { holding } = useHeartGate();
  const free = Math.max((holding?.balance ?? 0) - (demo ? position.data?.locked ?? 0 : 0), 0);
  return (
    <AmountCard title="Lock $LOCKET" icon={<Lock className="size-4 text-primary-glow" />} hint="Locked $LOCKET earns pure GRAM every block. Withdraw anytime."
      max={free} cta="Lock into the HEART" loading={lock.isPending} disabled={!demo} onSubmit={(n) => lock.mutateAsync(n)}
      success={(n) => `${n.toLocaleString()} $LOCKET locked ♥`} />
  );
}
