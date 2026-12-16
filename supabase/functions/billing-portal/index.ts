// Opens the Stripe customer portal (invoices, payment method, cancel).
// POST { businessId, returnUrl }
import Stripe from 'npm:stripe@17'
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
    if (!stripeKey) return json({ error: 'Online billing is not set up yet.' }, 503)
    const stripe = new Stripe(stripeKey)
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: { user } } = await admin.auth.getUser(token)
    if (!user) return json({ error: 'Please log in.' }, 401)

    const { businessId, returnUrl } = await req.json()
    const { data: member } = await admin.from('business_members').select('role')
      .eq('business_id', businessId).eq('user_id', user.id).maybeSingle()
    if (!member) return json({ error: 'Not allowed.' }, 403)
    const { data: sub } = await admin.from('subscriptions').select('stripe_customer_id').eq('business_id', businessId).maybeSingle()
    if (!sub?.stripe_customer_id) return json({ error: 'No billing account yet. Choose a plan first.' }, 400)

    const portal = await stripe.billingPortal.sessions.create({ customer: sub.stripe_customer_id, return_url: returnUrl })
    return json({ url: portal.url })
  } catch (e) {
    console.error(e)
    return json({ error: 'Billing error. Please try again.' }, 500)
  }
})
