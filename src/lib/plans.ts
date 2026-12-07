// Re-export the shared plan table so the UI shows exactly what the server charges.
export * from "../../supabase/functions/_shared/plans";

export const formatINR = (paise: number) =>
  "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 });
