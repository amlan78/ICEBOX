// Starts or changes an ICEBOX business subscription.
// POST { businessId, tier: 'starter'|'professional'|'premium', interval: 'month'|'year', returnUrl }
// Needs secrets: STRIPE_SECRET_KEY. Uses SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (provided by Supabase).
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
    if (!stripeKey) return json({ error: 'Online billing is not set up yet. Please contact ICEBOX.' }, 503)
    const stripe = new Stripe(stripeKey)

    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: { user } } = await admin.auth.getUser(token)
    if (!user) return json({ error: 'Please log in.' }, 401)

    const { businessId, tier, interval, returnUrl } = await req.json()
    if (!['starter', 'professional', 'premium'].includes(tier) || !['month', 'year'].includes(interval)) {
      return json({ error: 'Invalid plan.' }, 400)
    }
    const { data: member } = await admin.from('business_members').select('role')
      .eq('business_id', businessId).eq('user_id', user.id).maybeSingle()
    if (!member) return json({ error: 'You are not a member of this business.' }, 403)

    const { data: biz } = await admin.from('businesses').select('id, name, email, status').eq('id', businessId).single()
    if (biz.status !== 'approved') return json({ error: 'Your business must be approved before you subscribe.' }, 400)

    const { data: plan } = await admin.from('plans').select('*').eq('tier', tier).single()
    const priceId = await ensurePrice(stripe, plan, interval)

    const { data: sub } = await admin.from('subscriptions').select('*').eq('business_id', businessId).maybeSingle()

    // Existing Stripe subscription: switch price in place (upgrade/downgrade with proration).
    if (sub?.stripe_subscription_id && !['canceled'].includes(sub.status)) {
      const current = await stripe.subscriptions.retrieve(sub.stripe_subscription_id)
      if (current.status !== 'canceled') {
        await stripe.subscriptions.update(current.id, {
          items: [{ id: current.items.data[0].id, price: priceId }],
          proration_behavior: 'create_prorations',
          cancel_at_period_end: false,
          metadata: { business_id: businessId, tier },
        })
        return json({ updated: true })
      }
    }

    let customerId = sub?.stripe_customer_id as string | undefined
    if (!customerId) {
      const customer = await stripe.customers.create({ name: biz.name, email: biz.email, metadata: { business_id: businessId } })
      customerId = customer.id
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      client_reference_id: businessId,
      subscription_data: { metadata: { business_id: businessId, tier } },
      metadata: { business_id: businessId, tier },
      success_url: `${returnUrl}?billing=success`,
      cancel_url: `${returnUrl}?billing=cancelled`,
    })
    return json({ url: session.url })
  } catch (e) {
    console.error(e)
    return json({ error: 'Billing error. Please try again.' }, 500)
  }
})

// One Stripe price per plan and interval, found by lookup key; a new price is made when the amount changes.
async function ensurePrice(stripe: Stripe, plan: Record<string, unknown>, interval: 'month' | 'year') {
  const amount = Math.round(Number(interval === 'month' ? plan.monthly_price : plan.annual_price) * 100)
  const key = `icebox_${plan.tier}_${interval}_${amount}`
  const found = await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 })
  if (found.data[0]) return found.data[0].id
  const products = await stripe.products.search({ query: `metadata['icebox_tier']:'${plan.tier}'` })
  const productId = products.data[0]?.id ??
    (await stripe.products.create({ name: `ICEBOX ${plan.name}`, metadata: { icebox_tier: String(plan.tier) } })).id
  const price = await stripe.prices.create({
    product: productId, currency: 'usd', unit_amount: amount, recurring: { interval }, lookup_key: key,
  })
  return price.id
}
