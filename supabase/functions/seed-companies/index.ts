import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const COMPANY_ACCOUNTS = [
  { email: 'technova@matchwork.rs', password: 'TechNova2026!', companyId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567801', name: 'TechNova Solutions' },
  { email: 'dataflow@matchwork.rs', password: 'DataFlow2026!', companyId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567802', name: 'DataFlow Analytics' },
  { email: 'cloudbridge@matchwork.rs', password: 'CloudBridge2026!', companyId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567803', name: 'CloudBridge Systems' },
  { email: 'fintech@matchwork.rs', password: 'FinTech2026!', companyId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567804', name: 'FinTech Innovations' },
  { email: 'greencode@matchwork.rs', password: 'GreenCode2026!', companyId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567805', name: 'GreenCode Labs' },
]

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const results = []

  for (const c of COMPANY_ACCOUNTS) {
    try {
      // Create auth user
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: c.email,
        password: c.password,
        email_confirm: true,
      })

      if (error) {
        results.push({ company: c.name, email: c.email, error: error.message })
        continue
      }

      const userId = data.user.id

      // Assign company role (bypass RLS with service role)
      await supabaseAdmin.from('user_roles').insert({ user_id: userId, role: 'company' })

      // Map user to company
      await supabaseAdmin.from('company_users').insert({ user_id: userId, company_id: c.companyId })

      results.push({ company: c.name, email: c.email, password: c.password, success: true })
    } catch (e) {
      results.push({ company: c.name, email: c.email, error: String(e) })
    }
  }

  return new Response(JSON.stringify({
    message: 'Company accounts seeded',
    results,
    credentials: COMPANY_ACCOUNTS.map(c => ({
      company: c.name,
      email: c.email,
      password: c.password,
    })),
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
