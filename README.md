# Agent Inbox

An open-source AI customer support agent. Reads your inbox, triages inbound email, drafts replies, closes threads — no human required.

Like [Intercom Fin](https://www.intercom.com/fin) or [Help Scout AI](https://www.helpscout.com), but you own the infrastructure.

## Demo

[Screenshot placeholder]

## How it works

1. New email arrives → Commune delivers it via webhook or polling
2. LLM reads the email → classifies urgency, category, sentiment
3. LLM drafts a reply based on thread history
4. You review (or skip review with `AUTO_SEND=true`) → Commune sends it

## Tech

- [Next.js 14](https://nextjs.org) — App Router, Server Actions
- [Vercel AI SDK](https://sdk.vercel.ai) — LLM streaming
- [Commune](https://commune.email) — email API for agents
- [shadcn/ui](https://ui.shadcn.com) — UI components

## Quick start

**1. Get a Commune API key**

Sign up at [commune.email](https://commune.email/?ref=agent-inbox) and create an inbox.

**2. Clone and install**

```bash
git clone https://github.com/shanjairaj7/agent-inbox
cd agent-inbox
npm install
```

**3. Configure**

```bash
cp .env.example .env.local
# Fill in COMMUNE_API_KEY, COMMUNE_INBOX_ID, OPENAI_API_KEY
```

**4. Run**

```bash
npm run dev
```

Open http://localhost:3000.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/shanjairaj7/agent-inbox&env=COMMUNE_API_KEY,COMMUNE_INBOX_ID,OPENAI_API_KEY)

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/shanjairaj7/agent-inbox)

## License

MIT
