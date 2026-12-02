import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      await checkAndSetUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for changes on auth state (log in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      await checkAndSetUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAndSetUser = async (currentUser) => {
    if (currentUser) {
      // Enforce KIIT email domain
      if (!currentUser.email?.endsWith('@kiit.ac.in')) {
        await supabase.auth.signOut();
        setUser(null);
        setAuthError('Access denied. Please use your @kiit.ac.in email address.');
        return;
      }

      // Ensure profile exists (handles cases where the DB trigger hasn't fired yet)
      try {
        await supabase.from('profiles').upsert({
          id: currentUser.id,
          email: currentUser.email,
          full_name: currentUser.user_metadata?.full_name,
          avatar_url: currentUser.user_metadata?.avatar_url,
        }, { onConflict: 'id', ignoreDuplicates: true });
      } catch (_) { /* profile already exists */ }

      // Fetch user role from profiles table
      let role = 'student';
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('role, full_name, roll_number, branch, semester')
          .eq('id', currentUser.id)
          .single();
        
        if (!error && profile) {
          role = profile.role || 'student';
          currentUser.profile = profile;
        }
      } catch (err) {
        // fallback
      }

      // Build a new user object so React detects the change
      const enrichedUser = { ...currentUser, role };
      setUser(enrichedUser);
      setAuthError(null);
      return;
    }
    setUser(null);
    setAuthError(null);
  };

  const signInWithGoogle = async () => {
    setAuthError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        queryParams: {
          // This hints Google to ask for a specific domain, though we still verify client-side
          hd: 'kiit.ac.in',
        },
        redirectTo: window.location.origin
      },
    });
    
    if (error) {
      setAuthError(error.message);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    signInWithGoogle,
    signOut,
    loading,
    authError,
    setAuthError
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

