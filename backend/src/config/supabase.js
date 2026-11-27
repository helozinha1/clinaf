const { createClient } = require('@supabase/supabase-js');

const urlSupabase = process.env.SUPABASE_URL;
const chaveServiceRoleSupabase = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!urlSupabase || !chaveServiceRoleSupabase) {
  throw new Error('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY devem estar definidos nas variáveis de ambiente.');
}

const clienteSupabase = createClient(urlSupabase, chaveServiceRoleSupabase, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

module.exports = clienteSupabase;
