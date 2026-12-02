import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

// This page is ONLY accessible when logged in.
// It lets the first admin grant themselves the role.
export default function AdminSetup() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [profiles, setProfiles] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading]);

  useEffect(() => {
    async function fetchProfiles() {
      const { data } = await supabase.from('profiles').select('id, email, role');
      if (data) setProfiles(data);
    }
    fetchProfiles();
  }, []);

  const grantSelfAdmin = async () => {
    if (!user) return;
    setStatus('loading');
    
    // First, ensure profile row exists
    const { error: upsertError } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name,
      avatar_url: user.user_metadata?.avatar_url,
      role: 'admin'
    }, { onConflict: 'id' });

    if (upsertError) {
      setMessage('Error: ' + upsertError.message + '. You need to run this via Supabase SQL Editor with elevated privileges.');
      setStatus('error');
    } else {
      setMessage('Success! You are now an admin. Please log out and log back in for changes to take effect.');
      setStatus('success');
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a] px-4">
      <div className="max-w-lg w-full bg-white dark:bg-[#1a1a1a] rounded-3xl p-8 border border-gray-200 dark:border-white/10 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Admin Setup</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Grant yourself admin access</p>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl p-4 mb-6 flex gap-3">
          <AlertTriangle className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" size={18} />
          <p className="text-sm text-amber-800 dark:text-amber-200">
            This page is for <strong>first-time admin setup only</strong>. Remove the route from App.jsx after setup is complete. Logged in as: <strong>{user?.email}</strong>
          </p>
        </div>

        {status === 'success' ? (
          <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 mb-4">
            <p className="text-sm text-emerald-800 dark:text-emerald-200 font-medium">{message}</p>
          </div>
        ) : status === 'error' ? (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl p-4 mb-4">
            <p className="text-sm text-red-800 dark:text-red-200 font-medium">{message}</p>
          </div>
        ) : null}

        <button
          onClick={grantSelfAdmin}
          disabled={status === 'loading' || status === 'success'}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors disabled:opacity-60 disabled:cursor-not-allowed mb-4"
        >
          {status === 'loading' ? 'Granting...' : status === 'success' ? '✓ Admin Granted' : `Grant Admin to ${user?.email}`}
        </button>

        {status === 'success' && (
          <button
            onClick={() => navigate('/admin')}
            className="w-full py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold transition-colors"
          >
            Go to Admin Panel →
          </button>
        )}

        {profiles.length > 0 && (
          <div className="mt-6 border-t border-gray-100 dark:border-white/5 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">All Profiles in DB</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {profiles.map(p => (
                <div key={p.id} className="flex items-center justify-between text-sm py-1.5 px-2 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5">
                  <span className="text-gray-700 dark:text-gray-300 truncate">{p.email}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${p.role === 'admin' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400'}`}>
                    {p.role || 'student'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
