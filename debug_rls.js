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

const supabaseAnon = createClient(envVars['VITE_SUPABASE_URL'], envVars['VITE_SUPABASE_ANON_KEY'], {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function testAdminInsert() {
  // Try to insert a dummy topic as an anonymous user (should fail)
  const { error: err1 } = await supabaseAnon.from('dsa_topics').insert([{ name: 'Test Topic ' + Date.now() }]);
  console.log('Anon insert error (expected):', err1?.message || 'Success (unexpected!)');

  // Need to get session. Since we can't easily sign in via Google here, 
  // let's just use the frontend alerts to guide the user.
}

testAdminInsert();
