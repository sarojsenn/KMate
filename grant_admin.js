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

const supabase = createClient(envVars['VITE_SUPABASE_URL'], envVars['SUPABASE_SECRET_KEY'], {
  auth: { autoRefreshToken: false, persistSession: false }
});

const USER_ID    = '2e451fb9-45ce-4002-8b6e-c9fed5611bb7';
const USER_EMAIL = '24051429@kiit.ac.in';
const USER_NAME  = '1429_SAROJ';

async function run() {
  console.log('Upserting admin profile for', USER_EMAIL);

  const { data, error } = await supabase
    .from('profiles')
    .upsert({
      id: USER_ID,
      email: USER_EMAIL,
      full_name: USER_NAME,
      role: 'admin'
    }, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    console.error('❌ Failed:', error.message);
  } else {
    console.log('✅ Admin granted successfully!');
    console.log('   ID   :', data.id);
    console.log('   Email:', data.email);
    console.log('   Role :', data.role);
  }
}

run();
