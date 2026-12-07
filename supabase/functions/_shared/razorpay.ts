// Razorpay helpers. Secrets live only in Supabase secrets, never in the browser.
import { PLANS } from "./plans.ts";

export const RZP_KEY_ID = Deno.env.get("RAZORPAY_KEY_ID") || "";
const RZP_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET") || "";
export const RZP_WEBHOOK_SECRET = Deno.env.get("RAZORPAY_WEBHOOK_SECRET") || "";

export const paymentsConfigured = () => !!RZP_KEY_ID && !!RZP_KEY_SECRET;

export async function rzp(path: string, init: RequestInit = {}) {
  const resp = await fetch(`https://api.razorpay.com/v1/${path}`, {
    ...init,
    headers: {
      Authorization: "Basic " + btoa(`${RZP_KEY_ID}:${RZP_KEY_SECRET}`),
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`Razorpay ${resp.status}: ${data?.error?.description || "request failed"}`);
  return data;
}

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string compare, so signatures can't be guessed byte by byte. */
export function safeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const checkoutSignatureValid = async (orderId: string, paymentId: string, signature: string) =>
  safeEqual(await hmacHex(RZP_KEY_SECRET, `${orderId}|${paymentId}`), signature);

/** Monthly prices passed to activate_order for converting unused days between plans. */
export const MONTHLY_PRICES = { pro: PLANS.pro.monthlyPaise, business: PLANS.business.monthlyPaise };
