// One place for calling Supabase edge functions.
// Adds the Firebase ID token (x-user-token) so the server knows who is calling,
// and raises a global "nayra:upgrade" event when the server says credits/plan are needed.
import { auth } from "@/lib/firebase";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export type UpgradeDetail = { code: string; message: string; needed?: number; resetsAt?: string };

export async function edgeHeaders(extra: Record<string, string> = {}): Promise<Record<string, string>> {
  const token = auth.currentUser ? await auth.currentUser.getIdToken() : "";
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    ...(token ? { "x-user-token": token } : {}),
    ...extra,
  };
}

/** fetch() for /functions/v1/<name>. Pass a plain object as `json` to send JSON. */
export async function edgeFetch(
  name: string,
  init: Omit<RequestInit, "body"> & { json?: unknown; body?: BodyInit } = {},
): Promise<Response> {
  const { json, headers, ...rest } = init;
  const h = await edgeHeaders({
    ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
    ...((headers as Record<string, string>) || {}),
  });
  const resp = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: "POST",
    ...rest,
    headers: h,
    body: json !== undefined ? JSON.stringify(json) : init.body,
  });

  if (resp.status === 402 || resp.status === 403 || resp.status === 401) {
    try {
      const data = await resp.clone().json();
      if (data?.code === "CREDITS_EXHAUSTED" || data?.code === "PLAN_REQUIRED") {
        window.dispatchEvent(new CustomEvent<UpgradeDetail>("nayra:upgrade", {
          detail: { code: data.code, message: data.error, needed: data.needed, resetsAt: data.resetsAt },
        }));
      }
    } catch { /* not JSON */ }
  }
  if (resp.ok && resp.headers.has("x-credits-remaining")) {
    window.dispatchEvent(new CustomEvent("nayra:credits", { detail: Number(resp.headers.get("x-credits-remaining")) }));
  }
  return resp;
}

/** POST JSON and parse the JSON reply. Throws with the server's error message on failure. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers type the reply
export async function edgeJson<T = any>(name: string, body: unknown): Promise<T> {
  const resp = await edgeFetch(name, { json: body });
  let data: { error?: string } | null = null;
  try { data = await resp.json(); } catch { /* empty */ }
  if (!resp.ok) throw new Error(data?.error || `Request failed (${resp.status})`);
  return data as T;
}
