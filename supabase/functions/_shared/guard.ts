// Auth + plan + credit checks shared by every paid edge function.
// The browser sends its Firebase ID token in the `x-user-token` header. We verify it here
// with Google's public keys, so nobody can call a tool without a real signed-in account.
import { createRemoteJWKSet, jwtVerify } from "https://esm.sh/jose@5.9.6";
import { corsHeaders } from "./ai-call.ts";
import { ACTIONS, CYCLE_DAYS, PLANS, type Action, type PlanId } from "./plans.ts";

const FIREBASE_PROJECT_ID = Deno.env.get("FIREBASE_PROJECT_ID") || "zyronce-12";
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const MAX_BODY_BYTES = 8 * 1024 * 1024;

// Billing switch. The subscriptions / credit_usage tables are not set up on this project yet,
// so keep billing OFF: every signed-in user gets unlimited free access and the guard makes no
// database calls. Set to true (and run the billing migration) to re-enable plans and credits.
export const BILLING_ENABLED = false;

export type User = { uid: string; email: string | null };

export type Account = {
  plan: PlanId;
  periodEnd: string | null; // paid plan valid until
  cycleStart: string;
  cycleEnd: string;
  creditLimit: number;
};

export type GuardCtx = User & Account & { charged: number; remaining: number; refund: () => Promise<void> };

export function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", ...extra },
  });
}

/** Verify the Firebase ID token. Returns null if missing or invalid. */
export async function getUser(req: Request): Promise<User | null> {
  const token = req.headers.get("x-user-token");
  if (!token || token.length > 4096) return null;
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    const uid = typeof payload.sub === "string" ? payload.sub : "";
    if (!uid || uid.length > 128) return null;
    return { uid, email: typeof payload.email === "string" ? payload.email : null };
  } catch {
    return null;
  }
}

/** Call the database as service_role through PostgREST. */
export async function db(path: string, init: RequestInit = {}) {
  const resp = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!resp.ok) throw new Error(`DB ${resp.status}: ${(await resp.text()).slice(0, 300)}`);
  const text = await resp.text();
  return text ? JSON.parse(text) : null;
}

export const rpc = (fn: string, args: Record<string, unknown>) =>
  db(`rpc/${fn}`, { method: "POST", body: JSON.stringify(args) });

/** Current plan and credit cycle for a user. */
export async function getAccount(uid: string): Promise<Account> {
  const rows = await db(
    `subscriptions?user_id=eq.${encodeURIComponent(uid)}&select=plan,period_anchor,current_period_end`,
  );
  const now = Date.now();
  const sub = rows?.[0];
  if (sub && new Date(sub.current_period_end).getTime() > now && (sub.plan === "pro" || sub.plan === "business")) {
    const anchor = new Date(sub.period_anchor).getTime();
    const end = new Date(sub.current_period_end).getTime();
    const cycleMs = CYCLE_DAYS * 86400_000;
    const n = Math.max(0, Math.floor((now - anchor) / cycleMs));
    const cycleStart = anchor + n * cycleMs;
    return {
      plan: sub.plan,
      periodEnd: sub.current_period_end,
      cycleStart: new Date(cycleStart).toISOString(),
      cycleEnd: new Date(Math.min(cycleStart + cycleMs, end)).toISOString(),
      creditLimit: PLANS[sub.plan as PlanId].credits,
    };
  }
  // Free plan: calendar month in India time (UTC+5:30).
  const ist = new Date(now + 330 * 60_000);
  const startIst = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - 330 * 60_000;
  const endIst = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth() + 1, 1) - 330 * 60_000;
  return {
    plan: "free",
    periodEnd: null,
    cycleStart: new Date(startIst).toISOString(),
    cycleEnd: new Date(endIst).toISOString(),
    creditLimit: PLANS.free.credits,
  };
}

export async function getUsed(uid: string, cycleStart: string): Promise<number> {
  const rows = await db(
    `credit_usage?user_id=eq.${encodeURIComponent(uid)}&period_start=eq.${encodeURIComponent(cycleStart)}&select=used`,
  );
  return rows?.[0]?.used ?? 0;
}

/**
 * Check login, plan and credits, and reserve the credits.
 * Returns a Response (401/402/403/413/503) to send back, or the context.
 */
export async function guard(req: Request, action: Action, cost?: number): Promise<GuardCtx | Response> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BODY_BYTES) return json({ error: "Request too large", code: "TOO_LARGE" }, 413);

  const user = await getUser(req);
  if (!user) return json({ error: "Please sign in again to use this tool.", code: "AUTH_REQUIRED" }, 401);

  // Billing disabled: unlimited free access, no database lookups.
  if (!BILLING_ENABLED) {
    return {
      ...user,
      plan: "business",
      periodEnd: null,
      cycleStart: new Date(0).toISOString(),
      cycleEnd: new Date(0).toISOString(),
      creditLimit: Number.MAX_SAFE_INTEGER,
      charged: 0,
      remaining: Number.MAX_SAFE_INTEGER,
      refund: async () => {},
    };
  }

  let account: Account;
  try {
    account = await getAccount(user.uid);
  } catch (e) {
    console.error("guard: account lookup failed", e);
    return json({ error: "Service busy, please try again.", code: "UNAVAILABLE" }, 503);
  }

  const def = ACTIONS[action];
  if (def.proOnly && !PLANS[account.plan].proTools) {
    return json({
      error: `${def.label} is available on the Pro and Business plans.`,
      code: "PLAN_REQUIRED",
      plan: account.plan,
    }, 403);
  }

  const amount = Math.max(0, Math.floor(cost ?? def.credits));
  let remaining = account.creditLimit;
  if (amount > 0) {
    try {
      remaining = await rpc("consume_credits", {
        p_user: user.uid,
        p_period: account.cycleStart,
        p_amount: amount,
        p_limit: account.creditLimit,
      });
    } catch (e) {
      console.error("guard: consume_credits failed", e);
      return json({ error: "Service busy, please try again.", code: "UNAVAILABLE" }, 503);
    }
    if (remaining < 0) {
      return json({
        error: account.plan === "business"
          ? `You have used this cycle's credits. They reset on ${new Date(account.cycleEnd).toDateString()}.`
          : `Not enough credits. This needs ${amount} credits. Upgrade your plan to continue.`,
        code: "CREDITS_EXHAUSTED",
        plan: account.plan,
        needed: amount,
        resetsAt: account.cycleEnd,
      }, 402);
    }
  }

  let refunded = false;
  return {
    ...user,
    ...account,
    charged: amount,
    remaining,
    refund: async () => {
      if (refunded || amount === 0) return;
      refunded = true;
      try {
        await rpc("refund_credits", { p_user: user.uid, p_period: account.cycleStart, p_amount: amount });
      } catch (e) {
        console.error("refund failed", e);
      }
    },
  };
}

/**
 * Wrap a handler: handles CORS preflight, runs the guard, and refunds credits if the
 * handler throws or returns an error status. `cost` can read a clone of the request body.
 */
export function withGuard(
  action: Action,
  handler: (req: Request, ctx: GuardCtx) => Promise<Response>,
  opts: { cost?: (req: Request) => Promise<number | Response> } = {},
) {
  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    let cost: number | undefined;
    if (opts.cost) {
      const c = await opts.cost(req.clone());
      if (c instanceof Response) return c;
      cost = c;
    }

    const g = await guard(req, action, cost);
    if (g instanceof Response) return g;

    let res: Response;
    try {
      res = await handler(req, g);
    } catch (e) {
      await g.refund();
      console.error(`${action} crashed:`, e);
      return json({ error: "Something went wrong, credits were not charged." }, 500);
    }
    if (res.status >= 400) {
      await g.refund();
      return res;
    }
    const headers = new Headers(res.headers);
    if (BILLING_ENABLED) {
      headers.set("x-credits-remaining", String(g.remaining));
      headers.set("Access-Control-Expose-Headers", "x-credits-remaining");
    }
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  };
}
