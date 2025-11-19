<a href="https://nextjs-supabase-stripe-update.vercel.app">
  <img alt="Next.js SaaS Template" src="https://images.update.dev/nextjs-supabase-stripe-update-template-thumbnail.png">
  <h1 align="center">Next.js SaaS Starter Template</h1>
</a>

<p align="center">
  A full-featured SaaS starter with auth and billing-ready infrastructure—powered by <a href="https://supabase.com">Supabase</a> and <a href="https://nextjs.org/">Next.js</a>.
</p>

<p align="center">
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#demo"><strong>Demo</strong></a> ·
  <a href="#deploy-to-vercel"><strong>Deploy to Vercel</strong></a> ·
  <a href="#local-setup"><strong>Local Setup</strong></a> ·
  <a href="#support"><strong>Support</strong></a>
</p>

---

## ⚡ Features

- 🔐 **Authentication** — Supabase auth with magic links and social providers
- 💳 **Billing-Ready** — UI and infrastructure prepared for billing integration (Stripe, Paddle, etc.)
- 🔓 **Entitlements** — Placeholder entitlement system ready for billing provider integration
- 👥 **Organization-based billing** - Users are automatically associated with an organization on sign up by their email domain. A new organization will be created when a new domain is signed up. All users in the same organization can purchase subscription and access protected content.
- ⚙️ **Full-stack ready** — App Router, Middleware, Client, and Server usage supported
- 🎨 **UI** — Built with [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com)

---

## 🚀 Deploy to Vercel

Deploy your own instance with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fupdatedotdev%2Fnextjs-supabase-stripe-update&project-name=nextjs-saas-starter&repository-name=nextjs-saas-starter&demo-title=Next.js%20SaaS%20Starter&demo-description=A%20Next.js%20starter%20with%20Supabase%20auth%20and%20billing-ready%20infrastructure)

---

## 🛠️ Local Setup

### 1. Clone the project

```bash
git clone https://github.com/yourusername/nextjs-saas-starter.git
cd nextjs-saas-starter
```

### 2. Install dependencies

```bash
npm install
```

# or

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env.local` file based on the provided example:

```bash
cp .env.example .env.local
```

Fill in values from [Supabase project settings](https://app.supabase.com/project/_/settings/api):

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

When you integrate billing, add your billing provider's API keys here.

### 4. Set up database

Copy the entire content of `nextjs-supabase-stripe-update/supabase/migrations/001_create_organizations.sql` and run in supabase SQL editor. Then do the same for `nextjs-supabase-stripe-update/supabase/migrations/002_fix_rls_recursion.sql`. This will set up tables needed for organization-based billing.

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the app.

---

## 📦 What's Included

- 🔐 **Authentication**:
  - Supabase auth with sign-in/sign-up pages
  - Protected routes with middleware
  - Session management
- 🧠 **Entitlement System**:
  - Placeholder entitlement service (`utils/entitlements.ts`)
  - Ready for billing provider integration
  - Feature gating examples in protected routes
- 💳 **Billing-Ready UI**:
  - Pricing page with empty states
  - Subscription management page
  - Ready to integrate with Stripe, Paddle, or any billing provider

---

## 🧩 Tech Stack

- [Next.js](https://nextjs.org) - React framework with App Router
- [Supabase](https://supabase.com) - Authentication and database
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [shadcn/ui](https://ui.shadcn.com) - UI components

### Ready to Integrate

- [Stripe](https://stripe.com) - Payments and subscriptions
- [Paddle](https://paddle.com) - Alternative billing solution
- Or any other billing provider of your choice

---

## 🤝 Support

- 📚 [Next.js Documentation](https://nextjs.org/docs)
- 📚 [Supabase Documentation](https://supabase.com/docs)
- 🐛 Found a bug? [Open an issue](https://github.com/yourusername/nextjs-saas-starter/issues)

## 💳 Adding Billing Integration

This template is ready for billing integration. To add Stripe or another provider:

1. Install your billing provider's SDK (e.g., `npm install stripe`)
2. Update `utils/entitlements.ts` to check subscription status from your provider
3. Update the pricing page to fetch products from your provider
4. Update the subscription page to fetch and display user subscriptions
5. Implement checkout session creation in the pricing card component

See the TODO comments in the codebase for specific integration points.

---

## 📄 License

MIT
