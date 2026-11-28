import { supabase } from './supabase';

export type PlanTier = 'gold' | 'tanzanite';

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
      },
    },
  });

  if (signUpError) {
    throw signUpError;
  }

  if (!authData.user) {
    throw new Error('No user was created during signup.');
  }

  const { error: rpcError } = await supabase.rpc('create_business_for_owner', {
    p_business_name: businessName,
    p_industry: industry,
    p_owner_full_name: fullName,
    p_owner_email: email,
    p_plan: plan,
  });

  if (rpcError) {
    throw rpcError;
  }

  return {
    demo: false,
    plan,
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

  const { data: business, error: planError } = await supabase
    .from('businesses')
    .select('plan')
    .eq('owner_profile_id', authData.user.id)
    .maybeSingle();

  if (planError) {
    throw planError;
  }
  if (!business || (business.plan !== 'gold' && business.plan !== 'tanzanite')) {
    throw new Error('No Gold or Tanzanite subscription was found for this account.');
  }

  return {
    demo: false,
    plan: business.plan,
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
