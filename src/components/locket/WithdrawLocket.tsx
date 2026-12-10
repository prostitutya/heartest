import { Unlock } from "lucide-react";
import { useLocketProtocol } from "@/hooks/useLocketProtocol";
import { AmountCard } from "./AmountCard";

export function WithdrawLocket() {
  const { withdraw, position, demo } = useLocketProtocol();
  return (
    <AmountCard title="Withdraw $LOCKET" icon={<Unlock className="size-4 text-gold" />} hint="Your principal is always yours. No lock-up period."
      max={position.data?.locked ?? 0} cta="Withdraw" loading={withdraw.isPending} disabled={!demo} onSubmit={(n) => withdraw.mutateAsync(n)}
      success={(n) => `${n.toLocaleString()} $LOCKET returned to your wallet`} />
  );
}
