// Stripe webhook: keeps subscriptions and invoices in sync.
// Point a Stripe webhook at https://<project>.supabase.co/functions/v1/stripe-webhook with events:
// checkout.session.completed, customer.subscription.created, customer.subscription.updated,
// customer.subscription.deleted, invoice.paid, invoice.payment_failed
// Needs secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET.
import Stripe from 'npm:stripe@17'
import { createClient } from 'npm:@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '')
const cryptoProvider = Stripe.createSubtleCryptoProvider()
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

function mapStatus(s: Stripe.Subscription): string {
  if (s.status === 'trialing') return 'trial'
  if (s.status === 'active') return s.cancel_at_period_end ? 'canceling' : 'active'
  if (s.status === 'past_due' || s.status === 'unpaid' || s.status === 'incomplete') return 'past_due'
  if (s.status === 'paused') return 'suspended'
  return 'canceled'
}

async function syncSubscription(s: Stripe.Subscription) {
  const businessId = s.metadata?.business_id
  if (!businessId) return
  const price = s.items.data[0]?.price
  const tier = s.metadata?.tier ?? 'starter'
  const periodEnd = (s.items.data[0] as unknown as { current_period_end?: number })?.current_period_end
    ?? (s as unknown as { current_period_end?: number }).current_period_end
  const { error } = await db.from('subscriptions').upsert({
    business_id: businessId,
    tier,
    status: mapStatus(s),
    billing_interval: price?.recurring?.interval === 'year' ? 'year' : 'month',
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    trial_ends_at: s.trial_end ? new Date(s.trial_end * 1000).toISOString() : null,
    stripe_customer_id: typeof s.customer === 'string' ? s.customer : s.customer.id,
    stripe_subscription_id: s.id,
  })
  if (error) throw error
}

async function recordInvoice(inv: Stripe.Invoice, failed: boolean) {
  const subId = (inv as unknown as { subscription?: string }).subscription
    ?? (inv.parent as unknown as { subscription_details?: { subscription?: string } })?.subscription_details?.subscription
  let businessId = (inv.metadata?.business_id as string | undefined) ?? null
  if (!businessId && subId) {
    const { data } = await db.from('subscriptions').select('business_id').eq('stripe_subscription_id', subId).maybeSingle()
    businessId = data?.business_id ?? null
  }
  await db.from('invoices').upsert({
    id: inv.id,
    business_id: businessId,
    amount_paid: (inv.amount_paid ?? 0) / 100,
    currency: inv.currency,
    status: failed ? 'payment_failed' : (inv.status ?? 'paid'),
    hosted_invoice_url: inv.hosted_invoice_url,
    period_start: inv.period_start ? new Date(inv.period_start * 1000).toISOString() : null,
    period_end: inv.period_end ? new Date(inv.period_end * 1000).toISOString() : null,
  })
  if (failed && businessId) await db.from('subscriptions').update({ status: 'past_due' }).eq('business_id', businessId)
}

Deno.serve(async (req) => {
  const sig = req.headers.get('Stripe-Signature')
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
  if (!sig || !secret) return new Response('Not configured', { status: 400 })
  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(await req.text(), sig, secret, undefined, cryptoProvider)
  } catch (e) {
    return new Response(`Bad signature: ${(e as Error).message}`, { status: 400 })
  }
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.subscription) await syncSubscription(await stripe.subscriptions.retrieve(String(session.subscription)))
        break
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await syncSubscription(event.data.object as Stripe.Subscription)
        break
      case 'invoice.paid':
        await recordInvoice(event.data.object as Stripe.Invoice, false)
        break
      case 'invoice.payment_failed':
        await recordInvoice(event.data.object as Stripe.Invoice, true)
        break
    }
    return new Response(JSON.stringify({ received: true }), { headers: { 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error(e)
    return new Response('Handler error', { status: 500 })
  }
})
