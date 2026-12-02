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

// Use SERVICE KEY to bypass RLS
const supabase = createClient(envVars['VITE_SUPABASE_URL'], envVars['SUPABASE_SECRET_KEY'], {
  auth: { autoRefreshToken: false, persistSession: false }
});

// Also test with ANON KEY (what the browser uses)
const supabaseAnon = createClient(envVars['VITE_SUPABASE_URL'], envVars['VITE_SUPABASE_ANON_KEY'], {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function debug() {
  console.log('=== DEBUG: Checking profile for 24051429@kiit.ac.in ===\n');

  // 1. Check with service key (bypasses RLS)
  const { data: serviceData, error: serviceErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', '2e451fb9-45ce-4002-8b6e-c9fed5611bb7')
    .single();

  console.log('SERVICE KEY result:');
  if (serviceErr) console.log('  Error:', serviceErr.message);
  else console.log('  Data:', JSON.stringify(serviceData, null, 2));

  // 2. Check with anon key (what browser uses — subject to RLS)
  const { data: anonData, error: anonErr } = await supabaseAnon
    .from('profiles')
    .select('*')
    .eq('id', '2e451fb9-45ce-4002-8b6e-c9fed5611bb7')
    .single();

  console.log('\nANON KEY result:');
  if (anonErr) console.log('  Error:', anonErr.message, anonErr.code, anonErr.details);
  else console.log('  Data:', JSON.stringify(anonData, null, 2));

  // 3. List ALL profiles
  const { data: all, error: allErr } = await supabase
    .from('profiles')
    .select('id, email, role');
  
  console.log('\nALL PROFILES:');
  if (allErr) console.log('  Error:', allErr.message);
  else console.log('  Count:', all.length, '\n  Data:', JSON.stringify(all, null, 2));
}

debug();
