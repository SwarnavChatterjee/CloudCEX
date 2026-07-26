<div align="center">

# CloudCEX

**A Non-Custodial, Hybrid Digital Currency Exchange on Solana**

Real on-chain wallets. Real-time Jupiter liquidity routing. Zero client-side key exposure.

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7.9-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)](https://www.postgresql.org/)
[![Solana](https://img.shields.io/badge/Solana-Web3.js-9945FF?logo=solana)](https://solana.com/)
[![License](https://img.shields.io/badge/license-MIT-green)]()

[Quick Start](#-quick-start) • [Architecture](#-architecture) • [API Reference](#-api-reference) • [Security](#-security-model) • [Docs](#-documentation)

</div>

---

## Overview

CloudCEX is a production-grade, hybrid cryptocurrency exchange that pairs a familiar centralized-exchange UX with fully non-custodial, on-chain settlement. Every user is provisioned a **real Solana keypair** on sign-up, balances are read live from mainnet, and swaps are routed through **Jupiter's liquidity aggregator** and broadcast directly to the Solana network — no synthetic order book, no mocked balances, no custodial pooling of funds.

Built on **Next.js 16** (App Router + Turbopack), **Prisma 7**, and **PostgreSQL**, the stack is designed to run identically in local development and production via a single Docker Compose command.

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔐 **Google OAuth** | Frictionless sign-in and session persistence via NextAuth v4 |
| 🪪 **Automated Wallet Provisioning** | A real Solana `Keypair` is generated per user at registration (base58 public/secret key) |
| 🛡️ **Zero Client-Side Key Exposure** | Private keys never leave the server — not in sessions, JWTs, or API responses |
| 📡 **Live On-Chain Balances** | Real-time RPC balance reads for `SOL`, `USDC`, and `USDT` via Associated Token Accounts |
| 🔄 **Jupiter DEX v1 Swaps** | Real-time quote routing and server-side signed, broadcast swap execution |
| 🐳 **One-Command Deploy** | Full stack (Postgres + Next.js) via Docker Compose, with versioned Prisma migrations |

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2 (Turbopack, App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Auth | NextAuth.js (Google OAuth) |
| ORM | Prisma 7.9 (`@prisma/adapter-pg`) |
| Database | PostgreSQL 16 (Docker) |
| Blockchain | `@solana/web3.js`, `@solana/spl-token` |
| DEX Routing | Jupiter v1 API (`api.jup.ag/swap/v1`) |

## 🏗️ Architecture

```mermaid
graph TD
    Client["Browser Client (React / Next.js)"]
    NextAuth["NextAuth.js (Google OAuth)"]
    Postgres["PostgreSQL (Docker :5432)"]
    Prisma["Prisma 7 + @prisma/adapter-pg"]
    SolanaRPC["Solana Mainnet RPC"]
    JupiterAPI["Jupiter DEX v1 API"]

    Client <-->|OAuth / Session| NextAuth
    Client <-->|GET /api/wallet/tokens| SolanaRPC
    Client <-->|GET /api/swap/quote| JupiterAPI
    Client -->|POST /api/swap/execute| NextAuth
    NextAuth <-->|Query/Upsert| Prisma
    Prisma <-->|pg.Pool| Postgres
    NextAuth -->|Sign & Submit Tx| SolanaRPC
```

Private keys are generated and stored server-side only; the client ever sees a public wallet address, never a secret key.

## 📁 Repository Structure

```text
dcex/
├── docker-compose.yml          # Local/production PostgreSQL container
├── README.md                   # This file
├── USER_MANUAL.md              # End-user operating guide
├── AGENTS.md                   # Deep-dive architecture & engineering manual
└── frontend/
    ├── app/
    │   ├── api/
    │   │   ├── auth/[...nextauth]/route.ts  # OAuth route handler
    │   │   ├── swap/quote/route.ts          # Jupiter quote proxy
    │   │   ├── swap/execute/route.ts        # Server-side signing & broadcast
    │   │   └── wallet/tokens/route.ts       # On-chain balance reader
    │   ├── dashboard/page.tsx               # Wallet & balances dashboard
    │   ├── swap/page.tsx                    # Swap interface
    │   ├── markets/page.tsx                 # Markets (preview)
    │   ├── layout.tsx
    │   └── page.tsx                         # Landing page
    ├── lib/
    │   ├── auth.ts                          # NextAuth config & wallet provisioning
    │   └── prisma.ts                        # Prisma client singleton (pg adapter)
    ├── prisma/
    │   ├── schema.prisma                    # User / SolWallet / INRWallet models
    │   └── migrations/
    ├── prisma.config.ts
    └── next.config.ts                       # Turbopack external packages config
```

## 🚀 Quick Start

### Option A — One-Command Docker Setup

```bash
docker compose up --build
```

Spins up:
- **PostgreSQL 16** → `localhost:5432`
- **CloudCEX App** → `http://localhost:3000`

### Option B — Local Development

**Prerequisites:** Node.js 18+, Docker Desktop/Engine running.

```bash
# 1. Start the database only
docker compose up -d postgres

# 2. Run migrations & start the app
npx prisma migrate dev
npm run dev
```

Then open **http://localhost:3000**.

## ⚙️ Environment Variables

Set the following in `frontend/.env`:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials for NextAuth |
| `NEXTAUTH_SECRET` | Secret used to sign NextAuth session tokens |
| `SOLANA_RPC_URL` | Solana RPC endpoint — defaults to mainnet-beta; set to `https://api.devnet.solana.com` for Devnet testing |

## 📡 API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/api/wallet/tokens` | `GET` | Returns live `SOL`, `USDC`, `USDT` balances for the authenticated user's wallet |
| `/api/swap/quote` | `GET` | Fetches a real-time swap quote from Jupiter (`from`, `to`, `amount`, `slippageBps`) |
| `/api/swap/execute` | `POST` | Signs the returned Jupiter transaction server-side and broadcasts it to Solana |

All endpoints require an active NextAuth session and return `401 Unauthorized` otherwise.

## 🔐 Security Model

- **Non-custodial by design** — each user owns a dedicated on-chain Solana wallet.
- **Server-side key isolation** — `SolWallet.privateKey` is stored only in PostgreSQL and is read exclusively inside `/api/swap/execute` at signing time; it is never included in session tokens, JWTs, or client-facing API payloads.
- **Session-gated routes** — every wallet/swap API checks the NextAuth session before executing.
- **Transaction signing** happens in server memory using `Keypair.fromSecretKey`, immediately followed by broadcast — the raw key is never persisted outside the database or written to logs.

## 🧪 Verification & Build

Run these checks before shipping changes:

```bash
# Production compile check
cd frontend && npm run build

# Migration status
npx prisma migrate status

# Jupiter endpoint sanity check
node -e 'fetch("https://api.jup.ag/swap/v1/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=1000000000&slippageBps=50").then(r=>r.json()).then(d=>console.log("JUPITER OK:", d.outAmount));'
```

Inspect raw tables anytime with:

```bash
npx prisma studio   # http://localhost:51212
```

## 🧯 Troubleshooting

| Issue | Fix |
|---|---|
| New wallet shows `0.00` balances | Expected — fund the displayed wallet address from Phantom, Binance, etc. |
| Want to test without real funds | Set `SOLANA_RPC_URL="https://api.devnet.solana.com"` and use [faucet.solana.com](https://faucet.solana.com) |
| `PrismaClientInitializationError` | Ensure `@prisma/adapter-pg` + `pg` are installed and `lib/prisma.ts` wires the adapter |
| Turbopack `Cannot find module '.prisma/client/default'` | Confirm `serverExternalPackages` in `next.config.ts` includes `@prisma/client`, `pg`, `@solana/web3.js` |

For the full engineering post-mortem and design rationale, see **[AGENTS.md](AGENTS.md)**.

## 📄 Documentation

- **[USER_MANUAL.md](USER_MANUAL.md)** — step-by-step guide for signing in, viewing wallet balances, and swapping tokens.
- **[AGENTS.md](AGENTS.md)** — full architecture, schema, API pipeline, and failure/resolution log for developers and AI coding agents.

## 🤝 Contributing

1. Fork the repo and create a feature branch.
2. Run `npm run build` and `npx prisma migrate status` before opening a PR.
3. Describe schema or API changes clearly — this project touches real on-chain funds, so review is strict.

## 📜 License

MIT — see `LICENSE` for details.

---

<div align="center">
<sub>Built with Next.js, Prisma, and Solana Web3.js.</sub>
</div>