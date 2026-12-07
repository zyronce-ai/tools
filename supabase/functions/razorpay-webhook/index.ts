// Razorpay webhook (server to server). Activates the plan even if the user closed
// the browser before verify-payment ran. Set the URL in Razorpay Dashboard → Webhooks:
//   https://<project>.supabase.co/functions/v1/razorpay-webhook
// Events: payment.captured, order.paid. Secret: same value as RAZORPAY_WEBHOOK_SECRET.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { db, rpc } from "../_shared/guard.ts";
import { hmacHex, MONTHLY_PRICES, RZP_WEBHOOK_SECRET, safeEqual } from "../_shared/razorpay.ts";

const ok = (msg = "ok") => new Response(msg, { status: 200 });

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!RZP_WEBHOOK_SECRET) return new Response("Webhook not configured", { status: 503 });

  const raw = await req.text();
  if (raw.length > 100_000) return new Response("Too large", { status: 413 });
  const signature = req.headers.get("x-razorpay-signature") || "";
  if (!safeEqual(await hmacHex(RZP_WEBHOOK_SECRET, raw), signature)) {
    return new Response("Invalid signature", { status: 401 });
  }

  let event: any;
  try { event = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }
  if (event.event !== "payment.captured" && event.event !== "order.paid") return ok("ignored");

  const payment = event.payload?.payment?.entity;
  if (!payment?.order_id || !payment?.id || payment.status !== "captured") return ok("ignored");

  try {
    const rows = await db(`payment_orders?razorpay_order_id=eq.${encodeURIComponent(payment.order_id)}&select=amount_paise,status`);
    const order = rows?.[0];
    if (!order) return ok("unknown order");
    if (order.status === "paid") return ok("already paid");
    if (Number(payment.amount) !== order.amount_paise || payment.currency !== "INR") {
      console.error("webhook amount mismatch", payment.order_id);
      return ok("mismatch");
    }
    await rpc("activate_order", { p_razorpay_order_id: payment.order_id, p_payment_id: payment.id, p_prices: MONTHLY_PRICES });
    return ok();
  } catch (e) {
    console.error("webhook error:", e);
    return new Response("Retry later", { status: 500 }); // Razorpay retries on non-2xx
  }
});
