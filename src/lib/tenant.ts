import { supabase } from './supabase';

export type PlanTier = 'gold' | 'tanzanite';

function getPlanTier(value: unknown): PlanTier | null {
  return value === 'gold' || value === 'tanzanite' ? value : null;
}

async function createBusinessForAuthenticatedOwner({
  businessName,
  industry,
  fullName,
  email,
  plan,
}: {
  businessName: string;
  industry: string;
  fullName: string;
  email: string;
  plan: PlanTier;
}) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase.rpc('create_business_for_authenticated_owner', {
    p_business_name: businessName,
    p_industry: industry,
    p_owner_full_name: fullName,
    p_owner_email: email,
    p_plan: plan,
  });

  if (error) {
    throw error;
  }
}

export async function signUpBusinessOwner({
  fullName,
  email,
  password,
  businessName,
  industry,
  plan,
}: {
  fullName: string;
  email: string;
  password: string;
  businessName: string;
  industry: string;
  plan: PlanTier;
}) {
  if (!supabase) {
    return {
      demo: true,
      plan,
      pendingEmailConfirmation: false,
      message: 'Supabase is not configured yet. This is demo-only onboarding.',
    };
  }

  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: 'owner',
        business_name: businessName,
        industry,
        plan,
      },
    },
  });

  if (signUpError) {
    throw signUpError;
  }

  if (!authData.user) {
    throw new Error('No user was created during signup.');
  }

  if (!authData.session) {
    return {
      demo: false,
      plan,
      pendingEmailConfirmation: true,
      message: 'Check your email to confirm your account, then sign in to finish setting up your business.',
    };
  }

  await createBusinessForAuthenticatedOwner({ businessName, industry, fullName, email, plan });

  return {
    demo: false,
    plan,
    pendingEmailConfirmation: false,
    message: 'Your business account was created successfully.',
  };
}

export async function signInBusinessOwner({ email, password }: { email: string; password: string }) {
  if (!supabase) {
    return {
      demo: true,
      plan: null,
      message: 'Supabase is not configured yet. Demo mode only.',
    };
  }

  const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    throw signInError;
  }
  if (!authData.user) {
    throw new Error('No user was returned during sign-in.');
  }

  let { data: business, error: planError } = await supabase
    .from('businesses')
    .select('plan')
    .eq('owner_profile_id', authData.user.id)
    .maybeSingle();

  if (planError) {
    throw planError;
  }

  if (!business) {
    const metadata = authData.user.user_metadata;
    const plan = getPlanTier(metadata.plan);
    const businessName = typeof metadata.business_name === 'string' ? metadata.business_name.trim() : '';
    const industry = typeof metadata.industry === 'string' ? metadata.industry : 'Retail';
    const fullName = typeof metadata.full_name === 'string' ? metadata.full_name : '';

    if (!plan || !businessName) {
      throw new Error('No business workspace is linked to this account. Contact support to complete setup.');
    }

    await createBusinessForAuthenticatedOwner({
      businessName,
      industry,
      fullName,
      email: authData.user.email ?? email,
      plan,
    });

    const result = await supabase
      .from('businesses')
      .select('plan')
      .eq('owner_profile_id', authData.user.id)
      .maybeSingle();

    business = result.data;
    planError = result.error;
  }

  if (planError) {
    throw planError;
  }
  const plan = business ? getPlanTier(business.plan) : null;
  if (!plan) {
    throw new Error('No Gold or Tanzanite subscription was found for this account.');
  }

  return {
    demo: false,
    plan,
    message: 'Signed in successfully.',
  };
}

export async function signOutBusinessOwner() {
  if (!supabase) {
    return { demo: true, message: 'Demo sign-out only.' };
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }

  return { demo: false, message: 'Signed out successfully.' };
}
