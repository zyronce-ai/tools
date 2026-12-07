// Called by the browser after Razorpay checkout succeeds. The plan is activated only after:
// 1) the checkout signature matches (HMAC with our secret),
// 2) the order belongs to the signed-in user,
// 3) Razorpay itself confirms the payment is captured for the same order and amount.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/ai-call.ts";
import { db, getUser, json, rpc } from "../_shared/guard.ts";
import { checkoutSignatureValid, MONTHLY_PRICES, paymentsConfigured, rzp } from "../_shared/razorpay.ts";

const ID = /^[A-Za-z0-9_]{6,64}$/;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: "Please sign in again.", code: "AUTH_REQUIRED" }, 401);
  if (!paymentsConfigured()) return json({ error: "Payments are not configured." }, 503);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const orderId = String(b.razorpay_order_id ?? "");
  const paymentId = String(b.razorpay_payment_id ?? "");
  const signature = String(b.razorpay_signature ?? "");
  if (!ID.test(orderId) || !ID.test(paymentId) || !/^[a-f0-9]{64}$/.test(signature)) {
    return json({ error: "Invalid payment details" }, 400);
  }

  try {
    if (!(await checkoutSignatureValid(orderId, paymentId, signature))) {
      return json({ error: "Payment could not be verified." }, 400);
    }

    const rows = await db(`payment_orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}&select=user_id,amount_paise,status,plan`);
    const order = rows?.[0];
    if (!order || order.user_id !== user.uid) return json({ error: "Order not found." }, 404);
    if (order.status === "paid") return json({ ok: true, plan: order.plan, alreadyPaid: true });

    let payment = await rzp(`payments/${paymentId}`);
    if (payment.order_id !== orderId || Number(payment.amount) !== order.amount_paise || payment.currency !== "INR") {
      console.error("verify-payment mismatch", { orderId, paymentId });
      return json({ error: "Payment details do not match the order." }, 400);
    }
    if (payment.status === "authorized") {
      payment = await rzp(`payments/${paymentId}/capture`, {
        method: "POST",
        body: JSON.stringify({ amount: order.amount_paise, currency: "INR" }),
      });
    }
    if (payment.status !== "captured") {
      return json({ error: "Payment is not complete yet. If money was debited, your plan will activate automatically within a few minutes." }, 409);
    }

    const result = await rpc("activate_order", {
      p_razorpay_order_id: orderId,
      p_payment_id: paymentId,
      p_prices: MONTHLY_PRICES,
    });
    return json({ ok: true, plan: result?.plan, periodEnd: result?.current_period_end ?? null });
  } catch (e) {
    console.error("verify-payment error:", e);
    return json({ error: "Could not confirm payment right now. If money was debited, your plan will activate automatically within a few minutes." }, 500);
  }
});
