import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AdminProfile } from '../types/database';

interface AuthContextType {
  user: any | null;
  adminProfile: AdminProfile | null;
  isAdmin: boolean;
  loading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Check demo admin local session
  const DEMO_SESSION_KEY = 'aadvik_demo_admin_session';

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user && mounted) {
            setUser(session.user);
            await checkAdminStatus(session.user.id, session.user.email);
          } else if (mounted) {
            checkLocalDemoAuth();
          }
        } catch (e) {
          console.warn('Error reading Supabase session:', e);
          if (mounted) checkLocalDemoAuth();
        }
      } else {
        if (mounted) checkLocalDemoAuth();
      }

      if (mounted) setLoading(false);
    }

    function checkLocalDemoAuth() {
      try {
        const stored = localStorage.getItem(DEMO_SESSION_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setUser({ id: parsed.id, email: parsed.email });
          setAdminProfile({
            id: parsed.id,
            email: parsed.email,
            full_name: 'Aadvik Administrator',
            role: 'superadmin',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
          setIsAdmin(true);
        }
      } catch (e) {
        console.warn('Demo session parse error:', e);
      }
    }

    initializeAuth();

    let subscription: any = null;
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          await checkAdminStatus(session.user.id, session.user.email);
        } else {
          setUser(null);
          setAdminProfile(null);
          setIsAdmin(false);
        }
      });
      subscription = data.subscription;
    }

    return () => {
      mounted = false;
      if (subscription) subscription.unsubscribe();
    };
  }, []);

  async function checkAdminStatus(userId: string, _email?: string): Promise<{ ok: boolean; reason?: string }> {
    if (!supabase) return { ok: false, reason: 'Supabase client not initialized.' };
    try {
      const { data, error } = await supabase
        .from('admin_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('Error checking admin_profiles:', error.message);
        setIsAdmin(false);
        setAdminProfile(null);
        return { ok: false, reason: `Supabase RLS/DB error: ${error.message}` };
      }

      if (data) {
        setAdminProfile(data as AdminProfile);
        setIsAdmin(true);
        return { ok: true };
      }

      setIsAdmin(false);
      setAdminProfile(null);
      return { ok: false };
    } catch (err: any) {
      console.warn('Exception checking admin_profiles:', err);
      setIsAdmin(false);
      setAdminProfile(null);
      return { ok: false, reason: err?.message || 'Unexpected error checking admin_profiles.' };
    }
  }

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // If Supabase is connected, use real Supabase Auth
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) {
          setUser(data.user);
          const status = await checkAdminStatus(data.user.id, data.user.email);
          if (!status.ok) {
            await supabase.auth.signOut();
            setUser(null);
            return {
              success: false,
              error:
                status.reason ||
                `Login verified, lekin "${data.user.email}" abhi public.admin_profiles table mein superadmin nahi hai.`,
            };
          }
          return { success: true };
        }
        return { success: false, error: 'Authentication failed. No user returned.' };
      } catch (err: any) {
        return { success: false, error: err.message || 'Authentication failed' };
      }
    }

    // Local admin bootstrap / demo verification (useful for local development before Supabase deployment)
    const validEmails = ['admin@aadvik.solutions', 'aadviksolutionsraipur@gmail.com'];
    if (validEmails.includes(email.toLowerCase()) && password === 'Aadvik@2026') {
      const demoUser = {
        id: 'admin-local-uuid-001',
        email: email.toLowerCase(),
      };
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      setAdminProfile({
        id: demoUser.id,
        email: demoUser.email,
        full_name: 'Aadvik Administrator (Local Mode)',
        role: 'superadmin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      setIsAdmin(true);
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid credentials. For local preview use admin@aadvik.solutions with password Aadvik@2026, or configure Supabase credentials in .env.'
    };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Signout error:', e);
      }
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
    setAdminProfile(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        isAdmin,
        loading,
        isConfigured: isSupabaseConfigured,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
