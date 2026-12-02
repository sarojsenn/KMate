import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const envFile = fs.readFileSync('.env', 'utf-8');
const envVars = {};
envFile.split(/\r?\n/).forEach(line => {
  if (line && !line.startsWith('#')) {
    const parts = line.split('=');
    if (parts.length >= 2) {
      envVars[parts[0].trim()] = parts.slice(1).join('=').trim();
    }
  }
});

// Must use SERVICE KEY to access auth.admin API
const supabase = createClient(envVars['VITE_SUPABASE_URL'], envVars['SUPABASE_SECRET_KEY'], {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function syncUsers() {
  console.log('Fetching all users from auth.users...');
  
  // List all users. Note: listUsers() paginates, but default is 50. Let's fetch more.
  const { data: { users }, error } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000
  });

  if (error) {
    console.error('Error fetching auth users:', error.message);
    return;
  }

  console.log(`Found ${users.length} users in auth.users.`);

  const profilesToInsert = users.map(u => ({
    id: u.id,
    email: u.email,
    full_name: u.user_metadata?.full_name || u.email.split('@')[0],
    avatar_url: u.user_metadata?.avatar_url || null,
    role: u.email === '24051429@kiit.ac.in' ? 'admin' : 'student',
    created_at: u.created_at
  }));

  console.log('Upserting missing profiles...');
  const { error: upsertError } = await supabase
    .from('profiles')
    .upsert(profilesToInsert, { onConflict: 'id', ignoreDuplicates: true });

  if (upsertError) {
    console.error('Error upserting profiles:', upsertError.message);
  } else {
    console.log('✅ Successfully synchronized all legacy users to the profiles table!');
  }
}

syncUsers();
