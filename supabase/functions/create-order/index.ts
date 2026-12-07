// Creates a Razorpay order. The browser sends only { plan, months };
// the amount is always calculated here from _shared/plans.ts.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/ai-call.ts";
import { db, getAccount, getUser, json } from "../_shared/guard.ts";
import { DURATIONS, PLANS, priceFor, type PaidPlanId } from "../_shared/plans.ts";
import { paymentsConfigured, rzp, RZP_KEY_ID } from "../_shared/razorpay.ts";

const MAX_ORDERS_PER_HOUR = 15;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: "Please sign in to buy a plan.", code: "AUTH_REQUIRED" }, 401);
  if (!paymentsConfigured()) return json({ error: "Payments are not live yet. Please try again later.", code: "PAYMENTS_OFF" }, 503);

  let body: { plan?: unknown; months?: unknown };
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }

  const plan = body.plan;
  const months = Number(body.months);
  if (plan !== "pro" && plan !== "business") return json({ error: "Unknown plan" }, 400);
  if (!DURATIONS.some((d) => d.months === months)) return json({ error: "Unknown duration" }, 400);
  const price = priceFor(plan as PaidPlanId, months);
  if (!price) return json({ error: "Unknown plan" }, 400);

  try {
    // Basic abuse limit.
    const since = new Date(Date.now() - 3600_000).toISOString();
    const recent = await db(
      `payment_orders?user_id=eq.${encodeURIComponent(user.uid)}&created_at=gte.${encodeURIComponent(since)}&select=id`,
    );
    if ((recent?.length ?? 0) >= MAX_ORDERS_PER_HOUR) {
      return json({ error: "Too many attempts. Please wait a while and try again." }, 429);
    }

    const account = await getAccount(user.uid);
    const order = await rzp("orders", {
      method: "POST",
      body: JSON.stringify({
        amount: price.totalPaise,
        currency: "INR",
        receipt: `nt_${Date.now().toString(36)}`,
        notes: { uid: user.uid, plan, months: String(months) },
      }),
    });

    await db("payment_orders", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        user_id: user.uid,
        email: user.email,
        plan,
        months,
        amount_paise: price.totalPaise,
        currency: "INR",
        razorpay_order_id: order.id,
      }),
    });

    const p = PLANS[plan as PaidPlanId];
    return json({
      orderId: order.id,
      keyId: RZP_KEY_ID,
      amount: price.totalPaise,
      currency: "INR",
      plan,
      months,
      breakdown: { basePaise: price.basePaise, discountPaise: price.discountPaise, totalPaise: price.totalPaise },
      description: `${p.name} plan, ${months} month${months > 1 ? "s" : ""}`,
      currentPlan: account.plan,
      email: user.email,
    });
  } catch (e) {
    console.error("create-order error:", e);
    return json({ error: "Could not start payment. Please try again." }, 500);
  }
});
