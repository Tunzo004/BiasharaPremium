create or replace function public.create_business_for_authenticated_owner(
  p_business_name text,
  p_industry text,
  p_owner_full_name text,
  p_owner_email text,
  p_plan public.subscription_plan_tier
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required to create a business.';
  end if;

  delete from public.profiles
  where id = auth.uid()
    and business_id is null;

  return public.create_business_for_owner(
    p_business_name,
    p_industry,
    p_owner_full_name,
    p_owner_email,
    p_plan
  );
end;
$$;
