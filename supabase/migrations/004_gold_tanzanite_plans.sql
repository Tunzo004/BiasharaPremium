alter type public.subscription_plan_tier rename value 'starter' to 'gold';
alter type public.subscription_plan_tier rename value 'pro' to 'tanzanite';

update public.businesses
set plan = 'tanzanite'
where plan = 'scale';

update public.tenant_subscriptions
set plan_tier = 'tanzanite',
    monthly_price = 15000,
    annual_price = null
where plan_tier = 'scale';

update public.tenant_subscriptions
set monthly_price = case plan_tier
      when 'gold' then 10000
      when 'tanzanite' then 15000
    end,
    annual_price = null
where plan_tier in ('gold', 'tanzanite');

update public.subscription_plans
set name = 'Gold',
    monthly_price = 10000,
    annual_price = null,
    features = '{"inventory": true, "sales": true, "reports": true, "speech_to_text": true, "ai_assistant": false}'::jsonb,
    is_active = true
where tier = 'gold';

update public.subscription_plans
set name = 'Tanzanite',
    monthly_price = 15000,
    annual_price = null,
    features = '{"inventory": true, "sales": true, "reports": true, "speech_to_text": false, "ai_assistant": true}'::jsonb,
    is_active = true
where tier = 'tanzanite';

update public.subscription_plans
set is_active = false
where tier = 'scale';
