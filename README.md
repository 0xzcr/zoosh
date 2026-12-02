# Zoosh

Zoosh is a group-expense app for friends. Members create groups and outings, log shared expenses, review balances, and settle the final amounts through one net payment per debtor. Supabase handles authentication and data, Prava handles passkey-protected payment authorization, Cashfree handles the incoming payment and recipient payouts, and Linq and email deliver settlement notifications.

## Project Structure

```text
app/                 Next.js pages, layouts, API routes, and auth callbacks
app/(app)/            Protected application pages
app/(auth)/           Login and signup pages
app/api/              Server-side application endpoints
components/           Reusable UI, navigation, forms, and payment components
constants/            Shared application constants and auth helpers
lib/                  Server clients, ledger logic, provider integrations, and utilities
public/               Public files such as the service worker and static assets
supabase/migrations/  Ordered database schema, RLS, functions, and policy changes
tests/                Automated ledger and application tests
```

## Key Areas

- `app/(app)/groups/`: groups, outings, expenses, balances, and settlement screens.
- `app/api/`: authenticated server routes for groups, outings, expenses, settlements, and webhooks.
- `app/api/subgroups/[subgroupId]/expenses/transcribe/`: server-only push-to-talk audio transcription; the returned text goes through the normal expense parser.
- `components/forms/`: interactive forms and actions used throughout the app.
- `components/forms/expense-entry-form.tsx`: typed and push-to-talk expense capture with the shared confirmation flow.
- `lib/ledger.ts`: client-side ledger and net-settlement calculations used by tests and UI logic.
- `lib/supabase/`: browser, server, admin, and session-refresh Supabase clients.
- `lib/prava.ts`: server-side Prava session creation, result polling, credential extraction, and status reporting.
- `lib/cashfree.ts`: Cashfree payment, beneficiary, payout transfer, and webhook verification.
- `lib/linq.ts`: Linq notifications and webhook verification.
- `supabase/migrations/`: the source of truth for the database schema and security policies.

## Setup

```bash
npm install
cp .env.example .env.local
```

**Supabase (required).**
- Create a project and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. `npm run build` needs them too, because some pages are prerendered.
- Apply `supabase/migrations/` in filename order, with `npx supabase db push` on a linked project or in the SQL editor.

**Expense parsing.**
- Typed expenses become structured data through an OpenAI-compatible chat API with tool calling.
- `OPENAI_BASE_URL` points it at another server, so a local model works without a paid key:

```bash
OPENAI_BASE_URL=http://localhost:11434/v1   # Ollama
OPENAI_API_KEY=ollama
OPENAI_EXPENSE_MODEL=qwen2.5:3b
```

- With `qwen2.5:3b`, "I paid 900 for dinner, split between me and Bob" parses to 90000 paise, split equally between the payer and Bob.
- Voice expenses use the same base URL for `/audio/transcriptions`. Ollama doesn't serve that endpoint, so voice needs OpenAI or a local Whisper server with the OpenAI API.

**Payments and notifications (optional for trying the app).**
- Prava and Cashfree keys are needed only to settle, and should stay on sandbox keys while testing.
- Linq and Resend send settlement reminders.
- Each one is described in `.env.example`.

## Common Commands

```bash
npm run dev
npm run lint
npm test        # ledger and expense-parser tests; no network or keys needed
npm run build
```
