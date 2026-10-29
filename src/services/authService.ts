import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CustomerUser } from '../types';

export interface AuthResponse {
  success: boolean;
  user?: CustomerUser;
  error?: string;
}

/**
 * Resolves user role safely from both profile table record and auth metadata.
 * Accounts for admin roles assigned via Supabase Dashboard (app_metadata or user_metadata)
 * as well as public.profiles table.
 */
export const resolveUserRole = (authUser?: any, profile?: CustomerUser | null): 'admin' | 'customer' => {
  if (profile?.role === 'admin') return 'admin';
  const appRole = authUser?.app_metadata?.role;
  if (typeof appRole === 'string' && appRole.toLowerCase() === 'admin') return 'admin';
  const userRole = authUser?.user_metadata?.role;
  if (typeof userRole === 'string' && userRole.toLowerCase() === 'admin') return 'admin';
  return 'customer';
};

export const fetchUserProfile = async (userId: string): Promise<CustomerUser | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      name: data.full_name || 'Valued Client',
      email: data.email || '',
      phone: data.phone || '',
      role: (data.role as 'customer' | 'admin') || 'customer',
      savedAddresses: data.saved_addresses || [],
    };
  } catch (err) {
    console.warn('Error fetching user profile from database:', err);
    return null;
  }
};

export const signInWithPassword = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  if (!isSupabaseConfigured) {
    return {
      success: false,
      error: 'Database is in local mode. Please configure Supabase credentials.',
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return { success: false, error: error?.message || 'Invalid email or password' };
    }

    let profile = await fetchUserProfile(data.user.id);
    const role = resolveUserRole(data.user, profile);

    // If role is admin in Auth but not yet updated in profiles table, sync profile record
    if (role === 'admin' && (!profile || profile.role !== 'admin')) {
      try {
        await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            email: data.user.email,
            full_name: data.user.user_metadata?.full_name || 'Administrator',
            role: 'admin',
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
        profile = await fetchUserProfile(data.user.id);
      } catch (syncErr) {
        console.warn('Profile sync notice:', syncErr);
      }
    }

    const user: CustomerUser = {
      id: data.user.id,
      name: profile?.name || data.user.user_metadata?.full_name || email.split('@')[0],
      email: data.user.email || email,
      phone: profile?.phone || data.user.user_metadata?.phone || '',
      role,
      savedAddresses: profile?.savedAddresses || [],
    };

    return { success: true, user };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error during sign in' };
  }
};

export const signUpWithEmail = async (
  email: string,
  password: string,
  fullName: string,
  phone: string
): Promise<AuthResponse> => {
  if (!isSupabaseConfigured) {
    return {
      success: false,
      error: 'Supabase is not configured yet. Please configure environment variables.',
    };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data.user) {
      return { success: false, error: 'Sign up failed. Please try again.' };
    }

    // Upsert the profile record directly to ensure it exists
    try {
      await supabase.from('profiles').upsert(
        {
          id: data.user.id,
          email: data.user.email,
          full_name: fullName.trim(),
          phone: phone.trim(),
          role: 'customer',
        },
        { onConflict: 'id' }
      );
    } catch {
      // Trigger handles this if present
    }

    const user: CustomerUser = {
      id: data.user.id,
      name: fullName.trim(),
      email: data.user.email || email,
      phone: phone.trim(),
      role: 'customer',
    };

    return { success: true, user };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unexpected error during sign up' };
  }
};

export const signOutUser = async (): Promise<void> => {
  if (!isSupabaseConfigured) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('Error signing out of Supabase:', err);
  }
};

export const getCurrentAuthUser = async (): Promise<CustomerUser | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    // Validate session with Supabase Auth server
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;

    const profile = await fetchUserProfile(user.id);
    const role = resolveUserRole(user, profile);

    return {
      id: user.id,
      name: profile?.name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Valued Guest',
      email: user.email || '',
      phone: profile?.phone || user.user_metadata?.phone || '',
      role,
      savedAddresses: profile?.savedAddresses || [],
    };
  } catch (err) {
    console.warn('Error reading authenticated session:', err);
    return null;
  }
};
