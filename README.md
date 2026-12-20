# BiasharaPremium

BiasharaPro is a multi-tenant business management platform for retail shops, supermarkets, hardware stores, boutiques, pharmacies, wholesale businesses, restaurants, and service businesses.

## Features
- Owner and seller role support
- Business onboarding and isolated tenant data model
- Sales and purchase entry with calculations
- Gold subscription: speech-to-text dictation in supported browsers (English and Kiswahili)
- Tanzanite subscription: AI assistant scaffolding for writing help and business advice
- Inventory tracking and stock movement alerts
- Dashboard analytics using real data
- Excel and PDF export support
- Responsive dashboard and mobile-friendly layout
- PWA-ready support
- Supabase-ready schema and Row Level Security design

## Prerequisites
- Node.js 18+
- npm 9+
- Supabase project with PostgreSQL enabled

## Local setup
1. Install dependencies:
   npm install
2. Create your environment file:
   cp .env.example .env.local
3. Demo mode is enabled by default and does not make Supabase requests. To use live authentication, set `VITE_DEMO_MODE=false` and configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`.
4. Start the dev server:
   npm run dev

## Supabase database setup
Apply the migrations in `supabase/migrations/` in order.

## Netlify deployment
1. Push the repository to GitHub.
2. In Netlify, select "Add new site" -> "Import an existing project".
3. Use the build command:
   npm run build
4. Publish directory:
   dist
5. Add the same environment variables in Netlify site settings.

## Security notes
- Keep Supabase anon keys in the frontend only.
- Never expose the service role key in client-side code.
- Enforce tenant isolation using `business_id` and RLS policies.
- Sensitive mutations should be validated server-side in Supabase.

## Demo mode
The app runs in demo mode by default, even if stale Supabase environment values are present. Sign-in and signup work locally without a live database. To opt in to Supabase authentication, set `VITE_DEMO_MODE=false` and provide valid configuration. When email confirmation is enabled, confirm the signup email and then sign in to finish creating the business workspace.

## Speech-to-text
Gold includes microphone dictation for supported text and numeric fields. Choose English or Kiswahili under Settings. Dictation requires a browser with the Web Speech API and microphone permission; audio may be processed by the browser's speech recognition service.

## Subscriptions and AI
Gold costs TZS 10,000/month and includes dictation. Tanzanite costs TZS 15,000/month and includes the AI assistant. Plan selection and feature visibility are prepared, but payment checkout is not connected.

The Tanzanite assistant has business-advice and writing-help modes. It only receives the conversation explicitly sent by the user; it does not read Supabase or application business data. The provider adapter is intentionally pending until an AI API is selected; adding credentials alone will not connect it. `VITE_AI_ASSISTANT_ENABLED` is a public build-time switch; keep `AI_PROVIDER_URL` and `AI_API_KEY` server-side in Netlify and never expose them through a `VITE_` variable.
