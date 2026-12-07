// Returns the signed-in user's plan and credit balance. Read-only.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/ai-call.ts";
import { db, getAccount, getUsed, getUser, json } from "../_shared/guard.ts";
import { paymentsConfigured } from "../_shared/razorpay.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const user = await getUser(req);
  if (!user) return json({ error: "Please sign in.", code: "AUTH_REQUIRED" }, 401);
  try {
    const a = await getAccount(user.uid);
    const used = await getUsed(user.uid, a.cycleStart);
    const payments = await db(
      `payment_orders?user_id=eq.${encodeURIComponent(user.uid)}&status=eq.paid&select=plan,months,amount_paise,paid_at,razorpay_payment_id&order=paid_at.desc&limit=10`,
    );
    return json({
      plan: a.plan,
      periodEnd: a.periodEnd,
      credits: { limit: a.creditLimit, used, remaining: Math.max(0, a.creditLimit - used), resetsAt: a.cycleEnd },
      payments: payments ?? [],
      paymentsEnabled: paymentsConfigured(),
    });
  } catch (e) {
    console.error("account error:", e);
    return json({ error: "Could not load account." }, 500);
  }
});
