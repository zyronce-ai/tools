import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { edgeJson } from "@/lib/edge";
import type { PlanId } from "@/lib/plans";

export type AccountInfo = {
  plan: PlanId;
  periodEnd: string | null;
  credits: { limit: number; used: number; remaining: number; resetsAt: string };
  payments: { plan: string; months: number; amount_paise: number; paid_at: string; razorpay_payment_id: string }[];
  paymentsEnabled: boolean;
};

/** The signed-in user's plan and credits, straight from the server. */
export function usePlan() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ["account", user?.id];

  const query = useQuery({
    queryKey: key,
    queryFn: () => edgeJson<AccountInfo>("account", {}),
    enabled: !!user,
    staleTime: 60_000,
    retry: 1,
  });

  // Update the balance right after any tool call, without another request.
  useEffect(() => {
    const onCredits = (e: Event) => {
      const remaining = (e as CustomEvent<number>).detail;
      qc.setQueryData<AccountInfo>(key, (old) =>
        old ? { ...old, credits: { ...old.credits, remaining, used: old.credits.limit - remaining } } : old,
      );
    };
    const onUpgrade = () => qc.invalidateQueries({ queryKey: key });
    window.addEventListener("nayra:credits", onCredits);
    window.addEventListener("nayra:upgrade", onUpgrade);
    return () => {
      window.removeEventListener("nayra:credits", onCredits);
      window.removeEventListener("nayra:upgrade", onUpgrade);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qc, user?.id]);

  return { ...query, account: query.data, refresh: () => qc.invalidateQueries({ queryKey: key }) };
}
