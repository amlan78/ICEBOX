import { usePageMeta } from '../lib/meta'

const UPDATED = 'December 15, 2026'
const CONTACT = 'privacy@icebox.example' // replace with the real ICEBOX contact address before launch

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  usePageMeta(title)
  return (
    <article className="container-x max-w-3xl py-14">
      <p className="eyebrow">ICEBOX</p>
      <h1 className="font-display text-6xl leading-none">{title}</h1>
      <p className="mt-3 text-sm text-deep/60">Last updated {UPDATED}. Draft pending legal review.</p>
      <div className="mt-8 space-y-6 text-deep/90 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-night [&_li]:ml-5 [&_li]:list-disc">{children}</div>
    </article>
  )
}

export function Privacy() {
  return (
    <Page title="Privacy policy">
      <p>ICEBOX ("we", "us") runs a website that helps people discover Northern Minnesota and connects them with local businesses. This policy explains what we collect, why, and the choices you have.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>Account details:</b> your name, email address and password (stored securely by our authentication provider; we never see your password).</li>
        <li><b>Business details:</b> for businesses that register, the business name, contact person, address, phone, website, description, photos and any verification information you give us.</li>
        <li><b>Billing:</b> subscription payments are handled by Stripe. We receive your plan, payment status and invoices, but never your full card number.</li>
        <li><b>Usage:</b> basic technical data such as pages viewed, device and browser type, used to keep the site working and improve it.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To run your account, show business listings and send you the emails you need (for example sign-up confirmation, business approval, billing receipts).</li>
        <li>To review and verify businesses before they are listed.</li>
        <li>To keep the platform secure and prevent fraud.</li>
        <li>To understand which destinations and activities people are interested in, in aggregate.</li>
      </ul>
      <p>We do not sell your personal information.</p>
      <h2>Who we share it with</h2>
      <ul>
        <li>Service providers that run parts of ICEBOX for us: Supabase (database, login and file storage), Stripe (payments) and our website host.</li>
        <li>Public business information (name, description, photos, contact details you choose to publish) is shown to visitors on purpose.</li>
        <li>Authorities, when the law requires it.</li>
      </ul>
      <h2>Your choices and rights</h2>
      <p>You can view and update your details from your account, ask us for a copy of your data, or ask us to delete your account by emailing {CONTACT}. Minnesota residents have additional rights under the Minnesota Consumer Data Privacy Act, including access, correction, deletion and opting out of targeted advertising and sale of data. We will respond within the time the law requires.</p>
      <h2>Cookies</h2>
      <p>We use only the cookies and local storage needed to keep you signed in and remember basic preferences. If we add analytics or advertising cookies, we will ask for your consent first.</p>
      <h2>Security and retention</h2>
      <p>Data is encrypted in transit, access is limited by role, and we keep personal data only as long as your account is active or the law requires (for example tax records for billing).</p>
      <h2>Children</h2>
      <p>ICEBOX is not directed to children under 13, and we do not knowingly collect their data.</p>
      <h2>Contact</h2>
      <p>Questions? Email {CONTACT}.</p>
    </Page>
  )
}

export function Terms() {
  return (
    <Page title="Terms of use">
      <p>These terms apply to everyone who uses ICEBOX. By creating an account or registering a business you agree to them.</p>
      <h2>Using ICEBOX</h2>
      <ul>
        <li>ICEBOX is a discovery and marketing platform. Unless a listing clearly says it can be booked and paid on ICEBOX, bookings are made directly with the business, under that business's own terms.</li>
        <li>Prices, availability and descriptions are provided by businesses. We review businesses before listing them but cannot guarantee every detail. Always confirm important details with the business.</li>
        <li>Outdoor activities such as snowmobiling, ice fishing, boating and dog sledding carry real risks. Follow the operator's safety rules and check conditions, including ice and weather.</li>
      </ul>
      <h2>Accounts</h2>
      <p>Keep your login details safe and give accurate information. We may suspend accounts that misuse the platform, post false information or break these terms.</p>
      <h2>Businesses</h2>
      <ul>
        <li>You must be authorized to represent the business you register and hold any licences, permits and insurance your services require.</li>
        <li>Your listings must be accurate and lawful, and you must own or have permission to use every photo you upload. You give ICEBOX permission to display your listing content on the platform and in ICEBOX promotion.</li>
        <li>ICEBOX reviews every application and may approve, reject, suspend or remove a business at its discretion.</li>
      </ul>
      <h2>Subscriptions and billing</h2>
      <ul>
        <li>Plans renew automatically each month or year until cancelled. Prices are shown before you pay; taxes may apply.</li>
        <li>You can upgrade, downgrade or cancel at any time from your dashboard. Upgrades take effect immediately with a prorated charge; cancellations take effect at the end of the paid period. Payments already made are not refunded except where required by law.</li>
        <li>If a payment fails, your listings may be hidden until the balance is paid.</li>
        <li>Free trials end on the date shown and do not convert to a paid plan unless you choose one.</li>
      </ul>
      <h2>Liability</h2>
      <p>ICEBOX is provided "as is". To the extent the law allows, ICEBOX is not liable for services provided by listed businesses or for indirect losses, and our total liability to a business is limited to the fees it paid us in the previous 12 months.</p>
      <h2>Changes</h2>
      <p>We may update these terms. We will post the new version here and, for material changes, email account holders.</p>
      <h2>Law</h2>
      <p>These terms are governed by the laws of the State of Minnesota.</p>
    </Page>
  )
}
