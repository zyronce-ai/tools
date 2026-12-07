-- Billing, subscriptions and credit metering.
-- Users come from Firebase Auth, so user_id is the Firebase UID (text).
-- Only edge functions (service_role) may touch these tables. The browser has no access at all.

create table if not exists public.subscriptions (
  user_id text primary key,
  plan text not null check (plan in ('pro', 'business')),
  period_anchor timestamptz not null,        -- start of the first 30-day credit cycle
  current_period_end timestamptz not null,   -- plan valid until
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  email text,
  plan text not null check (plan in ('pro', 'business')),
  months int not null check (months in (1, 3, 12)),
  amount_paise int not null check (amount_paise > 0),
  currency text not null default 'INR',
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payment_orders_user_idx on public.payment_orders (user_id, created_at desc);

create table if not exists public.credit_usage (
  user_id text not null,
  period_start timestamptz not null,
  used int not null default 0 check (used >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, period_start)
);

alter table public.subscriptions enable row level security;
alter table public.payment_orders enable row level security;
alter table public.credit_usage enable row level security;
-- No policies: anon/authenticated get nothing. service_role bypasses RLS.
revoke all on public.subscriptions, public.payment_orders, public.credit_usage from anon, authenticated;

-- Atomically spend credits. Returns remaining credits, or -1 if not enough.
create or replace function public.consume_credits(p_user text, p_period timestamptz, p_amount int, p_limit int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare v_used int;
begin
  if p_amount < 0 then raise exception 'BAD_AMOUNT'; end if;
  if p_amount > p_limit then return -1; end if;
  insert into credit_usage (user_id, period_start, used)
  values (p_user, p_period, p_amount)
  on conflict (user_id, period_start) do update
    set used = credit_usage.used + excluded.used, updated_at = now()
    where credit_usage.used + excluded.used <= p_limit
  returning used into v_used;
  if v_used is null then return -1; end if;
  return p_limit - v_used;
end;
$$;

-- Give credits back when a tool call fails.
create or replace function public.refund_credits(p_user text, p_period timestamptz, p_amount int)
returns void
language sql
security definer
set search_path = public
as $$
  update credit_usage
  set used = greatest(0, used - greatest(p_amount, 0)), updated_at = now()
  where user_id = p_user and period_start = p_period;
$$;

-- Mark an order paid and extend/switch the plan. Idempotent: safe if called by both
-- verify-payment and the webhook. p_prices = monthly price in paise per plan, e.g.
-- {"pro": 39900, "business": 99900}, used to convert unused days when switching plans.
create or replace function public.activate_order(p_razorpay_order_id text, p_payment_id text, p_prices jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o payment_orders%rowtype;
  s subscriptions%rowtype;
  v_now timestamptz := now();
  v_add interval;
  v_anchor timestamptz;
  v_end timestamptz;
  v_ratio numeric;
begin
  select * into o from payment_orders where razorpay_order_id = p_razorpay_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if o.status = 'paid' then
    return jsonb_build_object('already_paid', true, 'plan', o.plan);
  end if;

  v_add := make_interval(days => 30 * o.months);
  select * into s from subscriptions where user_id = o.user_id for update;

  if found and s.current_period_end > v_now then
    if s.plan = o.plan then
      -- Same plan: extend from the current end date, keep the credit cycle.
      v_anchor := s.period_anchor;
      v_end := s.current_period_end + v_add;
    else
      -- Switching plan: convert the unused time of the old plan into days on the new plan.
      v_ratio := (p_prices ->> s.plan)::numeric / nullif((p_prices ->> o.plan)::numeric, 0);
      v_anchor := v_now;
      v_end := v_now + v_add + (s.current_period_end - v_now) * coalesce(v_ratio, 0)::double precision;
    end if;
  else
    v_anchor := v_now;
    v_end := v_now + v_add;
  end if;

  insert into subscriptions (user_id, plan, period_anchor, current_period_end, updated_at)
  values (o.user_id, o.plan, v_anchor, v_end, v_now)
  on conflict (user_id) do update
    set plan = excluded.plan, period_anchor = excluded.period_anchor,
        current_period_end = excluded.current_period_end, updated_at = v_now;

  update payment_orders
  set status = 'paid', razorpay_payment_id = p_payment_id, paid_at = v_now
  where id = o.id;

  return jsonb_build_object('already_paid', false, 'plan', o.plan, 'current_period_end', v_end);
end;
$$;

revoke all on function public.consume_credits(text, timestamptz, int, int) from public, anon, authenticated;
revoke all on function public.refund_credits(text, timestamptz, int) from public, anon, authenticated;
revoke all on function public.activate_order(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.consume_credits(text, timestamptz, int, int) to service_role;
grant execute on function public.refund_credits(text, timestamptz, int) to service_role;
grant execute on function public.activate_order(text, text, jsonb) to service_role;
