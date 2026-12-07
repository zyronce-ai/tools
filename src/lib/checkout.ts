// Razorpay checkout. The browser never decides the price: it asks the server to create an
// order for { plan, months }, opens Razorpay with that order, then asks the server to verify.
import { edgeJson } from "@/lib/edge";
import type { PaidPlanId } from "@/lib/plans";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global { interface Window { Razorpay?: RazorpayCtor } }

let scriptPromise: Promise<void> | null = null;
function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { scriptPromise = null; reject(new Error("Could not load Razorpay. Check your internet and try again.")); };
      document.body.appendChild(s);
    });
  }
  return scriptPromise;
}

type OrderReply = {
  orderId: string; keyId: string; amount: number; currency: string;
  plan: PaidPlanId; months: number; description: string; email: string | null;
};

export type CheckoutResult = { status: "paid"; plan: string; periodEnd: string | null } | { status: "cancelled" };

export async function startCheckout(plan: PaidPlanId, months: number, prefill: { name?: string; email?: string } = {}): Promise<CheckoutResult> {
  const [order] = await Promise.all([
    edgeJson<OrderReply>("create-order", { plan, months }),
    loadRazorpay(),
  ]);
  if (!window.Razorpay) throw new Error("Razorpay did not load");

  return new Promise<CheckoutResult>((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: "NayraTools",
      description: order.description,
      prefill: { name: prefill.name, email: prefill.email || order.email || undefined },
      theme: { color: "#c2410c" },
      modal: { ondismiss: () => resolve({ status: "cancelled" }) },
      handler: async (r: RazorpayResponse) => {
        try {
          const v = await edgeJson<{ ok: boolean; plan: string; periodEnd: string | null }>("verify-payment", r);
          resolve({ status: "paid", plan: v.plan, periodEnd: v.periodEnd });
        } catch (e) {
          reject(e);
        }
      },
    });
    rzp.on("payment.failed", (resp) => {
      // Razorpay keeps the modal open so the user can retry; just log the reason.
      console.warn("payment failed", resp?.error?.description);
    });
    rzp.open();
  });
}
