# Trustellar

**Verify Everything. Reveal Nothing.**

Trustellar is a privacy-preserving identity, credential, and intent verification protocol built for the Stellar ecosystem. It enables users, businesses, wallets, and applications to verify trust, identity, credentials, relationships, and transaction intent without exposing sensitive private data.

## Architecture

```
trustellar/
├── frontend/          # Next.js + TypeScript + Tailwind CSS
├── backend/           # Rust + Axum + PostgreSQL
├── contracts/         # Soroban smart contracts (Rust)
├── database/          # PostgreSQL schema and seed data
└── README.md
```

## Features

- **Wallet Authentication** - Passwordless login via Freighter wallet signature
- **Credential Wallet** - Proof of Humanity, KYC, Business, Age, Residency, Education, Relationship
- **Proof of Relationship** - Verify parent-child, employer-employee, school-student, and more
- **Intent Verification** - Match transaction purpose with required credentials
- **AI Fraud Intelligence** - Rule-based risk assessment (AI-ready architecture)
- **Wallet Lookup** - Public verification status for any Stellar wallet
- **Verifier Dashboard** - Review and approve credential requests
- **Admin Dashboard** - User management, fraud alerts, audit logs
- **Developer API** - REST endpoints for third-party Stellar apps
- **Soroban Contracts** - On-chain proof hashes via 4 smart contracts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Rust, Axum, SQLx, JWT |
| Database | PostgreSQL |
| Blockchain | Stellar, Soroban, Freighter |
| Auth | Wallet signature + JWT |

## Prerequisites

- **Node.js** 18+ and npm
- **Rust** 1.75+ (with cargo)
- **PostgreSQL** 15+
- **Soroban CLI** (for smart contracts)
- **Freighter Wallet** browser extension

## Quick Start

### Automated setup (Windows PowerShell)

```powershell
# From repo root
.\scripts\setup.ps1

# Start backend + frontend in separate terminals
.\scripts\start-dev.ps1
```

### 1. Database Setup

```bash
# Create database
createdb trustellar

# Run schema and seed
psql -d trustellar -f database/schema.sql
psql -d trustellar -f database/seed.sql
```

### 2. Backend

```bash
cd backend

# Copy and configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

# Run the server
cargo run
```

The API server starts at `http://localhost:8080`.

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Or on Windows, from the repo root:

```powershell
.\scripts\setup.ps1
.\scripts\start-dev.ps1
```

The frontend starts at `http://localhost:3000`.

### 4. Soroban Contracts (Optional)

```bash
cd contracts

# Build all contracts
cargo build --target wasm32-unknown-unknown --release

# Run tests
cargo test
```

## API Endpoints

### Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wallet/:address/status` | Wallet verification status |
| GET | `/api/wallet/:address/credentials` | Public credentials |
| GET | `/api/risk/:wallet` | Risk assessment |
| POST | `/api/relationship/check` | Check relationship |
| POST | `/api/verify/proof` | Verify proof hash |
| GET | `/api/intent/rules` | Intent rules |

### Authenticated

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/nonce` | Request auth nonce |
| POST | `/api/auth/verify` | Verify wallet signature |
| GET | `/api/dashboard` | User dashboard data |
| POST | `/api/credentials/request` | Request credential |
| POST | `/api/intent/check` | Check transaction intent |
| POST | `/api/risk-check` | Full risk check |
| POST | `/api/relationships` | Create relationship proof |

### Verifier

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/verifier/requests` | Pending requests |
| POST | `/api/verifier/requests/:id/review` | Approve/reject |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | System statistics |
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/alerts` | Fraud alerts |
| GET | `/api/admin/audit-logs` | Audit logs |

## Authentication Flow

1. User connects Freighter wallet
2. Frontend requests a nonce from `/api/auth/nonce`
3. User signs the authentication message with Freighter
4. Frontend sends signature to `/api/auth/verify`
5. Backend verifies Ed25519 signature against Stellar public key
6. Backend returns JWT token for session management

## Soroban Smart Contracts

| Contract | Purpose |
|----------|---------|
| `IdentityRegistryContract` | Register and verify wallet identities on-chain |
| `CredentialRegistryContract` | Issue and revoke credential proof hashes |
| `RelationshipProofContract` | Create and verify relationship proofs |
| `IntentVerificationContract` | Define rules and check transaction intents |

Only cryptographic proof hashes are stored on-chain. Private documents remain off-chain.

## Environment Variables

### Backend (`backend/.env`)

```
DATABASE_URL=postgres://trustellar:trustellar@localhost:5432/trustellar
JWT_SECRET=your-secure-secret
JWT_EXPIRY_HOURS=24
HOST=0.0.0.0
PORT=8080
CORS_ORIGINS=http://localhost:3000
STELLAR_NETWORK=testnet
RATE_LIMIT_PER_MINUTE=60
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## Security

- JWT authentication with configurable expiry
- Role-based access control (user, business_user, verifier, admin, developer)
- Passwordless wallet login via Ed25519 signature verification
- Input validation on all endpoints
- Rate limiting per IP/API key
- Comprehensive audit logging
- Secure CORS configuration
- No private document exposure on-chain

## License

Proprietary - Trustellar Team
