# Phase 0.5 Implementation Workflow
## Vertical Slice Strategy: Onboarding → Battle → Voting → Wallet (2 Weeks)

**Strategy**: Contracts-first, vertical slices (UI→API→DB→Deploy→E2E), Claude Code as implementation assistant

**Stack**:
- Frontend: Expo SDK 50 + React Navigation + NativeWind + React Query + Zustand
- Backend: Express 5 + Prisma + Supabase Postgres + Zod
- Deploy: Railway/Render (API) + EAS Preview (App)
- Quality: Vitest (API tests) + Sentry (crash tracking) + Pino (logging)

**Branch Strategy**: `main` (production) ← `dev` (integration) ← `feat/*` (features)

---

# WEEK 1: Foundation + SLICE-1 + SLICE-2

## Day 1 — Repository Scaffolding & Contract Lock

### Branch
```bash
git checkout -b feat/day1-scaffolding
```

### Contracts to Define

#### 1. Repository Structure Decision
```
Option A (Monorepo):
wdb/
├── apps/
│   ├── mobile/        # Expo app
│   └── api/          # Express API
├── packages/
│   └── shared-types/ # Zod schemas + TS types
└── package.json      # Turborepo/pnpm workspace

Option B (Separate Repos - RECOMMENDED for speed):
wdb-app/              # Expo SDK 50
wdb-api/              # Express 5 + Prisma
```

**Decision**: [ ] Monorepo  [ ] Separate (recommended)

#### 2. Prisma Schema (v1 - Core Entities)
```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  email         String?  @unique
  phoneNumber   String?  @unique
  username      String   @unique
  displayName   String
  avatarUrl     String?

  // Social auth
  googleId      String?  @unique
  appleId       String?  @unique
  kakaoId       String?  @unique

  // Security
  passwordHash  String?  // Only for email auth
  emailVerified Boolean  @default(false)

  // Timestamps
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  lastLoginAt   DateTime?

  // Relations
  wallet              UserWallet?
  battleParticipants  BattleParticipant[]
  battleVotes         BattleVote[]
  pointTransactions   PointTransaction[]
  withdrawalRequests  WithdrawalRequest[]

  @@index([email])
  @@index([username])
}

model UserWallet {
  id              String   @id @default(cuid())
  userId          String   @unique
  pointsBalance   Int      @default(0)  // Current available points
  pointsOnHold    Int      @default(0)  // Points in pending withdrawals
  lifetimeEarned  Int      @default(0)  // Total earned (for leaderboards)
  lifetimeSpent   Int      @default(0)  // Total spent

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model Battle {
  id              String   @id @default(cuid())
  title           String
  description     String?
  category        String   // e.g., "dance", "comedy", "cooking"

  // Status: draft, active, voting_closed, completed, cancelled
  status          String   @default("draft")

  // Lifecycle dates
  startDate       DateTime
  endDate         DateTime
  votingEndDate   DateTime

  // Entry requirements
  entryFee        Int      @default(5000)
  minDuration     Int      @default(15)   // seconds
  maxDuration     Int      @default(60)   // seconds
  maxFileSize     Int      @default(104857600) // 100MB in bytes

  // Prize pool
  prizePool       Int      @default(0)
  winnerPrize     Int      @default(0)
  runnerUpPrize   Int      @default(0)

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  // Relations
  participants    BattleParticipant[]
  votes           BattleVote[]

  @@index([status])
  @@index([startDate, endDate])
}

model BattleParticipant {
  id              String   @id @default(cuid())
  battleId        String
  userId          String

  // Video
  videoUrl        String
  thumbnailUrl    String
  title           String?
  description     String?
  duration        Int      // seconds
  fileSize        Int      // bytes

  // Performance
  votesCount      Int      @default(0)
  viewsCount      Int      @default(0)

  // Status: pending, approved, rejected, disqualified
  status          String   @default("pending")

  // Rankings (set after battle ends)
  finalRank       Int?
  prizeAwarded    Int      @default(0)

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  battle          Battle   @relation(fields: [battleId], references: [id], onDelete: Cascade)
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  votes           BattleVote[]

  @@unique([battleId, userId]) // One entry per user per battle
  @@index([battleId])
  @@index([userId])
  @@index([votesCount]) // For ranking queries
}

model BattleVote {
  id              String   @id @default(cuid())
  battleId        String
  participantId   String
  voterId         String   // userId who voted

  // Vote context
  votedAt         DateTime @default(now())

  battle          Battle            @relation(fields: [battleId], references: [id], onDelete: Cascade)
  participant     BattleParticipant @relation(fields: [participantId], references: [id], onDelete: Cascade)
  voter           User              @relation(fields: [voterId], references: [id], onDelete: Cascade)

  @@unique([battleId, voterId]) // One vote per user per battle
  @@index([battleId])
  @@index([participantId])
  @@index([voterId])
}

model PointTransaction {
  id              String   @id @default(cuid())
  userId          String

  // Transaction type: battle_entry_fee, battle_prize, signup_bonus, withdrawal, admin_adjustment
  type            String

  // Amount (positive = credit, negative = debit)
  amount          Int

  // Balance after this transaction
  balanceAfter    Int

  // Reference IDs
  battleId        String?
  withdrawalId    String?

  description     String?
  metadata        Json?    // Additional context

  createdAt       DateTime @default(now())

  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([type])
  @@index([createdAt])
}

model WithdrawalRequest {
  id              String   @id @default(cuid())
  userId          String

  // Amount & Status
  amount          Int
  status          String   @default("pending") // pending, processing, completed, rejected, cancelled

  // Bank details (encrypted before storage)
  bankName        String
  accountNumber   String   // ENCRYPTED
  accountHolder   String

  // Processing
  processedAt     DateTime?
  rejectionReason String?
  adminNotes      String?

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([status])
  @@index([createdAt])
}
```

#### 3. OpenAPI Schema (v1 - Core Endpoints)
```yaml
# openapi.yaml
openapi: 3.1.0
info:
  title: WDB API
  version: 0.5.0
  description: Video Battle Platform API

servers:
  - url: http://localhost:3000/api
    description: Local development
  - url: https://api-dev.wdb.app/api
    description: Development

paths:
  # ===== AUTH =====
  /auth/signup/email:
    post:
      tags: [Auth]
      summary: Email signup
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password, username]
              properties:
                email: { type: string, format: email }
                password: { type: string, minLength: 8 }
                username: { type: string, pattern: '^[a-zA-Z0-9_]{3,20}$' }
                displayName: { type: string }
      responses:
        '201':
          description: User created, 30k points credited
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthResponse'
        '400':
          $ref: '#/components/responses/BadRequest'
        '409':
          description: Email or username already exists
          content:
            application/json:
              schema:
                type: object
                properties:
                  code: { type: string, enum: [EMAIL_EXISTS, USERNAME_EXISTS] }
                  message: { type: string }

  /auth/login/email:
    post:
      tags: [Auth]
      summary: Email login
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email: { type: string, format: email }
                password: { type: string }
      responses:
        '200':
          description: Login successful
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthResponse'
        '401':
          description: Invalid credentials
          content:
            application/json:
              schema:
                type: object
                properties:
                  code: { type: string, enum: [INVALID_CREDENTIALS] }
                  message: { type: string }

  /auth/social/{provider}:
    post:
      tags: [Auth]
      summary: Social auth (Google/Apple/Kakao)
      parameters:
        - in: path
          name: provider
          required: true
          schema:
            type: string
            enum: [google, apple, kakao]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [idToken]
              properties:
                idToken: { type: string }
                username: { type: string } # Required for new users
      responses:
        '200':
          description: Login/signup successful
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthResponse'

  # ===== BATTLES =====
  /battles/active:
    get:
      tags: [Battles]
      summary: Get active battle
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Active battle found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Battle'
        '404':
          description: No active battles

  /battles/{battleId}/participants:
    get:
      tags: [Battles]
      summary: List battle participants
      security:
        - bearerAuth: []
      parameters:
        - in: path
          name: battleId
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Participants list
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/BattleParticipant'

  /battles/{battleId}/participants/presign:
    post:
      tags: [Battles]
      summary: Get presigned upload URL
      security:
        - bearerAuth: []
      parameters:
        - in: path
          name: battleId
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [fileName, fileSize, duration]
              properties:
                fileName: { type: string }
                fileSize: { type: integer }
                duration: { type: integer }
      responses:
        '200':
          description: Presigned URLs generated
          content:
            application/json:
              schema:
                type: object
                properties:
                  videoUploadUrl: { type: string }
                  videoPublicUrl: { type: string }
                  thumbnailUploadUrl: { type: string }
                  thumbnailPublicUrl: { type: string }
                  expiresIn: { type: integer }

  /battles/{battleId}/participate:
    post:
      tags: [Battles]
      summary: Submit battle entry
      security:
        - bearerAuth: []
      parameters:
        - in: path
          name: battleId
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [videoUrl, thumbnailUrl, duration, fileSize]
              properties:
                videoUrl: { type: string }
                thumbnailUrl: { type: string }
                title: { type: string }
                description: { type: string }
                duration: { type: integer }
                fileSize: { type: integer }
      responses:
        '201':
          description: Entry submitted, points deducted
          content:
            application/json:
              schema:
                type: object
                properties:
                  participantId: { type: string }
                  remainingBalance: { type: integer }
                  canParticipateAgain: { type: boolean }
        '400':
          description: Validation or business rule error
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: string
                    enum:
                      - BATTLE_NOT_ACTIVE
                      - ALREADY_PARTICIPATED
                      - INSUFFICIENT_POINTS
                      - INVALID_DURATION
                      - FILE_TOO_LARGE
                  message: { type: string }

  /battles/{battleId}/vote:
    post:
      tags: [Battles]
      summary: Vote for participant
      security:
        - bearerAuth: []
      parameters:
        - in: path
          name: battleId
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [participantId]
              properties:
                participantId: { type: string }
      responses:
        '201':
          description: Vote recorded
          content:
            application/json:
              schema:
                type: object
                properties:
                  voteId: { type: string }
                  newVoteCount: { type: integer }
        '400':
          description: Already voted or invalid state
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: string
                    enum:
                      - ALREADY_VOTED
                      - BATTLE_NOT_ACTIVE
                      - CANNOT_VOTE_OWN_ENTRY
                  message: { type: string }

  # ===== WALLET =====
  /wallet:
    get:
      tags: [Wallet]
      summary: Get wallet balance
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Wallet info
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Wallet'

  /wallet/transactions:
    get:
      tags: [Wallet]
      summary: Transaction history
      security:
        - bearerAuth: []
      parameters:
        - in: query
          name: limit
          schema:
            type: integer
            default: 20
        - in: query
          name: offset
          schema:
            type: integer
            default: 0
      responses:
        '200':
          description: Transactions list
          content:
            application/json:
              schema:
                type: object
                properties:
                  transactions:
                    type: array
                    items:
                      $ref: '#/components/schemas/PointTransaction'
                  total: { type: integer }

  /wallet/withdraw:
    post:
      tags: [Wallet]
      summary: Request withdrawal
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [amount, bankName, accountNumber, accountHolder]
              properties:
                amount: { type: integer, minimum: 50000 }
                bankName: { type: string }
                accountNumber: { type: string }
                accountHolder: { type: string }
      responses:
        '201':
          description: Withdrawal request created
          content:
            application/json:
              schema:
                type: object
                properties:
                  requestId: { type: string }
                  amount: { type: integer }
                  status: { type: string }
                  estimatedProcessingDate: { type: string, format: date }
        '400':
          description: Insufficient balance or validation error
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: string
                    enum:
                      - INSUFFICIENT_BALANCE
                      - BELOW_MINIMUM_WITHDRAWAL
                      - PENDING_WITHDRAWAL_EXISTS
                  message: { type: string }

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    AuthResponse:
      type: object
      properties:
        token: { type: string }
        user:
          type: object
          properties:
            id: { type: string }
            username: { type: string }
            displayName: { type: string }
            avatarUrl: { type: string }
        wallet:
          type: object
          properties:
            pointsBalance: { type: integer }

    Battle:
      type: object
      properties:
        id: { type: string }
        title: { type: string }
        description: { type: string }
        category: { type: string }
        status: { type: string }
        startDate: { type: string, format: date-time }
        endDate: { type: string, format: date-time }
        votingEndDate: { type: string, format: date-time }
        entryFee: { type: integer }
        participantsCount: { type: integer }

    BattleParticipant:
      type: object
      properties:
        id: { type: string }
        user:
          type: object
          properties:
            id: { type: string }
            username: { type: string }
            displayName: { type: string }
            avatarUrl: { type: string }
        videoUrl: { type: string }
        thumbnailUrl: { type: string }
        title: { type: string }
        votesCount: { type: integer }
        viewsCount: { type: integer }

    Wallet:
      type: object
      properties:
        pointsBalance: { type: integer }
        pointsOnHold: { type: integer }
        lifetimeEarned: { type: integer }

    PointTransaction:
      type: object
      properties:
        id: { type: string }
        type: { type: string }
        amount: { type: integer }
        balanceAfter: { type: integer }
        description: { type: string }
        createdAt: { type: string, format: date-time }

  responses:
    BadRequest:
      description: Validation error
      content:
        application/json:
          schema:
            type: object
            properties:
              code: { type: string }
              message: { type: string }
              errors: { type: array }
```

#### 4. Environment Variables Template
```bash
# wdb-api/.env.example
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/wdb
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# S3/R2 for video storage
S3_ENDPOINT=https://your-bucket.r2.cloudflarestorage.com
S3_BUCKET=wdb-videos
S3_ACCESS_KEY=
S3_SECRET_KEY=
S3_REGION=auto

# Social auth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
APPLE_CLIENT_ID=
KAKAO_CLIENT_ID=

# Logging
LOG_LEVEL=info

# wdb-app/.env.example
EXPO_PUBLIC_API_URL=http://localhost:3000/api
EXPO_PUBLIC_SENTRY_DSN=
```

### Implementation Checklist

#### Backend (`wdb-api/`)
- [ ] Initialize project
  ```bash
  mkdir wdb-api && cd wdb-api
  pnpm init -y
  pnpm add express zod cors pino pino-http jsonwebtoken bcrypt @prisma/client
  pnpm add -D ts-node-dev typescript @types/express @types/node @types/jsonwebtoken @types/bcrypt @types/cors vitest @vitest/ui prisma
  npx tsc --init
  ```
- [ ] Configure `tsconfig.json`
  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "module": "commonjs",
      "lib": ["ES2022"],
      "outDir": "./dist",
      "rootDir": "./src",
      "strict": true,
      "esModuleInterop": true,
      "skipLibCheck": true,
      "forceConsistentCasingInFileNames": true
    },
    "include": ["src/**/*"],
    "exclude": ["node_modules", "dist"]
  }
  ```
- [ ] Add scripts to `package.json`
  ```json
  {
    "scripts": {
      "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
      "build": "tsc",
      "start": "node dist/index.js",
      "test": "vitest",
      "db:migrate": "prisma migrate dev",
      "db:generate": "prisma generate",
      "db:studio": "prisma studio"
    }
  }
  ```
- [ ] Create Prisma schema (use schema above)
- [ ] Copy `.env.example` → `.env` and fill Supabase DATABASE_URL
- [ ] Run `pnpm db:migrate` to create tables
- [ ] Create basic Express structure:
  ```
  src/
  ├── index.ts              # App entry
  ├── config/
  │   └── env.ts           # Environment validation
  ├── middleware/
  │   ├── auth.ts          # JWT verification
  │   ├── errorHandler.ts  # Global error handling
  │   └── logger.ts        # Pino setup
  ├── routes/
  │   ├── auth.routes.ts
  │   ├── battles.routes.ts
  │   └── wallet.routes.ts
  ├── controllers/         # Route handlers
  ├── services/            # Business logic
  ├── utils/
  │   ├── prisma.ts        # Prisma client singleton
  │   └── errors.ts        # Custom error classes
  └── types/               # Shared types
  ```

#### Frontend (`wdb-app/`)
- [ ] Initialize Expo project
  ```bash
  npx create-expo-app wdb-app -t blank-typescript
  cd wdb-app
  ```
- [ ] Install dependencies
  ```bash
  npx expo install react-native-safe-area-context react-native-screens react-native-gesture-handler react-native-reanimated
  pnpm add @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
  pnpm add @tanstack/react-query zustand
  pnpm add axios zod
  npx expo install expo-secure-store expo-av expo-image-picker
  pnpm add nativewind
  pnpm add -D tailwindcss
  ```
- [ ] Setup NativeWind (follow docs: https://www.nativewind.dev/quick-starts/expo)
- [ ] Create basic structure:
  ```
  src/
  ├── navigation/
  │   ├── AuthStack.tsx
  │   └── MainStack.tsx
  ├── screens/
  │   ├─�� auth/
  │   │   ├── OnboardingScreen.tsx
  │   │   └── LoginScreen.tsx
  │   ├── battles/
  │   └── profile/
  ├── hooks/
  │   ├── useAuth.ts
  │   └── queries/         # React Query hooks
  ├── api/
  │   ├── client.ts        # Axios instance
  │   └── endpoints/
  ├── store/               # Zustand stores
  ├── components/
  └── types/               # Shared types (sync with backend)
  ```

#### CI/CD Setup
- [ ] Backend: Create Railway/Render project
  - [ ] Connect GitHub repo
  - [ ] Set environment variables
  - [ ] Enable auto-deploy from `dev` branch
- [ ] Frontend: Setup EAS
  ```bash
  cd wdb-app
  npx expo install eas-cli
  eas login
  eas build:configure
  ```
- [ ] Create `eas.json` with preview profile
  ```json
  {
    "build": {
      "preview": {
        "distribution": "internal",
        "ios": {
          "simulator": false
        }
      }
    }
  }
  ```
- [ ] GitHub Actions for API tests (optional for Day 1, can defer)

### Validation Gates
- [ ] `pnpm db:migrate` succeeds, tables created in Supabase
- [ ] Backend starts: `pnpm dev` → Server listening on port 3000
- [ ] Frontend starts: `npx expo start` → Metro bundler running
- [ ] Can access Supabase Studio: `pnpm db:studio`
- [ ] `.env` files exist (not committed) with placeholder values
- [ ] OpenAPI spec validated with Swagger Editor (paste yaml)

### Commit & Push
```bash
# Backend
cd wdb-api
git add .
git commit -m "feat: Day 1 - Backend scaffolding with Prisma schema"

# Frontend
cd wdb-app
git add .
git commit -m "feat: Day 1 - Frontend scaffolding with navigation"

git push origin feat/day1-scaffolding
# Create PR to dev
```

---

## Day 2 — SLICE-1: Onboarding & Authentication

### Branch
```bash
git checkout dev
git pull
git checkout -b feat/slice1-auth
```

### Contracts (Already Defined)
Refer to Day 1 OpenAPI:
- `POST /auth/signup/email`
- `POST /auth/login/email`
- `POST /auth/social/:provider`

Zod schemas for validation (create in `wdb-api/src/schemas/auth.schema.ts`):
```typescript
import { z } from 'zod';

export const signupEmailSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  username: z.string().regex(/^[a-zA-Z0-9_]{3,20}$/),
  displayName: z.string().min(1).optional(),
});

export const loginEmailSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const socialAuthSchema = z.object({
  idToken: z.string(),
  username: z.string().regex(/^[a-zA-Z0-9_]{3,20}$/).optional(),
});
```

### Claude Code Prompts

#### Backend - Auth Controller & Service

**Copy this into Claude Code:**
```
Role: Express 5 + Prisma backend engineer
Goal: Implement authentication system with email signup/login and 30k signup bonus

Constraints/Contracts:
- OpenAPI spec: POST /auth/signup/email, POST /auth/login/email
- Request validation: Use zod schemas (signupEmailSchema, loginEmailSchema)
- Response format: { token: string, user: {...}, wallet: { pointsBalance: number } }
- Business rules:
  1. Email signup: Hash password with bcrypt (10 rounds), create user + wallet in transaction
  2. Wallet creation: Initial 30,000 points, record in point_transactions as 'signup_bonus'
  3. JWT generation: Include userId, username, sign with JWT_SECRET, 7d expiry
  4. Login: Compare password, update lastLoginAt
- Failure cases:
  - Signup: Email exists → 409 {code:'EMAIL_EXISTS'}, Username exists → 409 {code:'USERNAME_EXISTS'}
  - Login: Invalid credentials → 401 {code:'INVALID_CREDENTIALS'}
  - Validation errors → 400 with zod error details
- Security:
  - Never return passwordHash in responses
  - Use Prisma transactions for wallet creation
  - Sanitize username (no SQL injection)

Output:
- TypeScript controllers: signupEmail, loginEmail (in src/controllers/auth.controller.ts)
- Service functions: createUserWithWallet, authenticateUser (in src/services/auth.service.ts)
- JWT utility: generateToken, verifyToken (in src/utils/jwt.ts)
- Error classes: AuthError, ValidationError (in src/utils/errors.ts)
- Route file: src/routes/auth.routes.ts with zod validation middleware
- Unit test stubs: src/controllers/__tests__/auth.controller.test.ts (vitest)

Sample request/response:
POST /auth/signup/email
Request: {"email":"test@example.com","password":"securepass123","username":"testuser"}
Success: {"token":"eyJ...","user":{"id":"clu...","username":"testuser","displayName":"testuser"},"wallet":{"pointsBalance":30000}}
Error (email exists): {"code":"EMAIL_EXISTS","message":"Email already registered"}
```

#### Frontend - Onboarding & Login Screens

**Copy this into Claude Code:**
```
Role: React Native + React Query engineer
Goal: Implement onboarding flow (3 slides) and email login/signup screens

Contracts:
- API endpoints:
  POST /api/auth/signup/email → { token, user, wallet }
  POST /api/auth/login/email → { token, user, wallet }
- Navigation: AuthStack (Onboarding → Login) → MainStack (on success)
- Token storage: expo-secure-store (key: 'userToken')
- State management: Zustand store for auth state

UI/Flow:
1. OnboardingScreen: 3 slides (intro, features, cta) with skip/next buttons, auto-advance to Login
2. LoginScreen: Email input, password input, "Login" button, "Sign up" link
3. SignupScreen: Email, password, username, displayName(optional), "Create account" button
4. Success: Store token → navigate to MainStack → show toast "Welcome! 30,000 points credited"
5. Error handling: Display error messages under inputs, network errors as toasts

Output:
- Screens: OnboardingScreen.tsx, LoginScreen.tsx, SignupScreen.tsx (in src/screens/auth/)
- Hooks: useAuthSignup, useAuthLogin (React Query mutations in src/hooks/queries/useAuth.ts)
- Zustand store: src/store/authStore.ts (token, user, setAuth, logout)
- Navigation: src/navigation/AuthStack.tsx
- API client: src/api/endpoints/auth.ts (axios calls)
- Types: src/types/auth.types.ts (AuthResponse, User, etc.)
- Components: Input, Button (reusable in src/components/ui/)

Sample flow:
App.tsx → Check token in SecureStore → If exists: MainStack, else: AuthStack
Login success → SecureStore.setItemAsync('userToken', token) → authStore.setAuth(user, token) → navigate('Main')
```

### Implementation Checklist

#### Backend
- [ ] Create zod schemas in `src/schemas/auth.schema.ts`
- [ ] Implement auth service (`src/services/auth.service.ts`):
  - [ ] `createUserWithWallet(email, password, username)` - Prisma transaction
  - [ ] `authenticateUser(email, password)` - Password verification
- [ ] Implement JWT utils (`src/utils/jwt.ts`):
  - [ ] `generateToken(payload)` - Sign with jsonwebtoken
  - [ ] `verifyToken(token)` - Verify and decode
- [ ] Create auth controller (`src/controllers/auth.controller.ts`):
  - [ ] `signupEmail` handler
  - [ ] `loginEmail` handler
- [ ] Create auth routes (`src/routes/auth.routes.ts`):
  - [ ] POST `/signup/email` with zod validation middleware
  - [ ] POST `/login/email` with zod validation
- [ ] Wire routes in `src/index.ts`: `app.use('/api/auth', authRoutes)`
- [ ] Test manually with curl/Postman:
  ```bash
  # Signup
  curl -X POST http://localhost:3000/api/auth/signup/email \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"test1234","username":"testuser"}'

  # Login
  curl -X POST http://localhost:3000/api/auth/login/email \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"test1234"}'
  ```

#### Frontend
- [ ] Setup Axios client (`src/api/client.ts`):
  ```typescript
  import axios from 'axios';
  import * as SecureStore from 'expo-secure-store';

  const api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL,
  });

  api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  export default api;
  ```
- [ ] Create auth store (`src/store/authStore.ts`):
  ```typescript
  import create from 'zustand';

  interface AuthState {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
  }

  export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    setAuth: (user, token) => set({ user, token }),
    logout: () => set({ user: null, token: null }),
  }));
  ```
- [ ] Implement OnboardingScreen with 3 slides
- [ ] Implement LoginScreen with form + validation
- [ ] Implement SignupScreen with form + validation
- [ ] Create React Query hooks:
  - [ ] `useAuthSignup` mutation
  - [ ] `useAuthLogin` mutation
- [ ] Wire AuthStack navigation
- [ ] Implement token persistence in App.tsx:
  ```typescript
  useEffect(() => {
    SecureStore.getItemAsync('userToken').then((token) => {
      if (token) {
        // Verify token with API, set auth state
      }
    });
  }, []);
  ```
- [ ] Test on iOS/Android:
  - [ ] Complete signup flow → verify 30k toast
  - [ ] Login flow → verify navigation to MainStack
  - [ ] Token persists across app restarts

### Validation Gates (DoD)
- [ ] Backend: Signup creates user + wallet with 30k points in single transaction
- [ ] Backend: Login returns valid JWT token
- [ ] Backend: Duplicate email/username returns 409 error
- [ ] Frontend: Onboarding renders 3 slides, navigates to Login
- [ ] Frontend: Signup success → token stored → MainStack rendered
- [ ] Frontend: Login success → token stored → MainStack rendered
- [ ] Frontend: Error messages displayed for invalid credentials
- [ ] E2E manual test: Fresh signup → see "30,000 points credited" toast
- [ ] Database: Check `user_wallets` table has `points_balance = 30000`
- [ ] Database: Check `point_transactions` has `signup_bonus` entry

### Commit & PR
```bash
git add .
git commit -m "feat(slice1): Implement email auth with 30k signup bonus"
git push origin feat/slice1-auth
# Create PR to dev, request review
```

---

## Day 3-4 — SLICE-2: Battle Browse & Upload

### Branch
```bash
git checkout dev
git pull
git checkout -b feat/slice2-battle-upload
```

### Contracts (Already Defined)
Refer to Day 1 OpenAPI:
- `GET /battles/active`
- `GET /battles/:id/participants`
- `POST /battles/:id/participants/presign`
- `POST /battles/:id/participate`

Additional Zod schemas (`wdb-api/src/schemas/battle.schema.ts`):
```typescript
import { z } from 'zod';

export const presignRequestSchema = z.object({
  fileName: z.string(),
  fileSize: z.number().max(104857600), // 100MB
  duration: z.number().min(15).max(60), // 15-60 seconds
});

export const participateSchema = z.object({
  videoUrl: z.string().url(),
  thumbnailUrl: z.string().url(),
  title: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  duration: z.number().min(15).max(60),
  fileSize: z.number().max(104857600),
});
```

### Claude Code Prompts

#### Backend - Battle Endpoints & S3 Presigned URLs

**Copy this into Claude Code:**
```
Role: Express 5 + Prisma + AWS S3 backend engineer
Goal: Implement battle browsing, presigned upload URLs, and participation with 5k point deduction

Constraints/Contracts:
- OpenAPI spec: GET /battles/active, POST /battles/:id/participants/presign, POST /battles/:id/participate
- S3 configuration: Use AWS SDK v3 (@aws-sdk/client-s3, @aws-sdk/s3-request-presigner)
  - Endpoint: env.S3_ENDPOINT (Cloudflare R2 compatible)
  - Bucket: env.S3_BUCKET
  - Generate presigned PUT URL (15min expiry) for video + thumbnail
- Business rules:
  1. GET /battles/active: Return first battle with status='active', include participantsCount
  2. POST /battles/:id/participants/presign:
     - Validate fileSize ≤ 100MB, duration 15-60s
     - Generate unique keys: videos/{battleId}/{userId}-{timestamp}.mp4, thumbnails/{battleId}/{userId}-{timestamp}.jpg
     - Return presigned PUT URLs + public URLs
  3. POST /battles/:id/participate:
     - Atomic transaction: Deduct 5000 from user_wallets.points_balance, insert point_transactions ('battle_entry_fee', -5000), create battle_participants
     - Check: balance ≥ 5000, battle status = 'active', user hasn't participated yet
- Failure cases:
  - Battle not found → 404
  - Battle not active → 400 {code:'BATTLE_NOT_ACTIVE'}
  - Already participated → 400 {code:'ALREADY_PARTICIPATED'}
  - Insufficient points → 400 {code:'INSUFFICIENT_POINTS'}
  - Invalid duration/fileSize → 400 with validation details
- Security:
  - userId from JWT (req.user.id)
  - Presigned URLs expire in 15 minutes

Output:
- S3 utility: src/utils/s3.ts (generatePresignedUrl, getPublicUrl)
- Battle service: src/services/battle.service.ts (getActiveBattle, createParticipation)
- Battle controller: src/controllers/battle.controller.ts (getActive, presign, participate)
- Routes: src/routes/battle.routes.ts (protected with auth middleware)
- Wallet service update: src/services/wallet.service.ts (deductPoints function with transaction)
- Tests: src/controllers/__tests__/battle.controller.test.ts

Sample request/response:
POST /battles/{id}/participants/presign
Request: {"fileName":"video.mp4","fileSize":50000000,"duration":30}
Response: {"videoUploadUrl":"https://...?X-Amz-Signature=...","videoPublicUrl":"https://.../videos/...","thumbnailUploadUrl":"...","thumbnailPublicUrl":"...","expiresIn":900}

POST /battles/{id}/participate
Request: {"videoUrl":"https://.../videos/...","thumbnailUrl":"https://.../thumbnails/...","duration":30,"fileSize":50000000}
Response: {"participantId":"clu...","remainingBalance":25000,"canParticipateAgain":false}
Error (insufficient): {"code":"INSUFFICIENT_POINTS","message":"Insufficient points. Required: 5000, Available: 2000"}
```

#### Frontend - Upload Screen & Battle Browse

**Copy this into Claude Code:**
```
Role: React Native + Expo + React Query engineer
Goal: Implement battle browse screen and video upload flow with entry fee UI

Contracts:
- API endpoints:
  GET /api/battles/active → { id, title, description, entryFee, participantsCount }
  POST /api/battles/:id/participants/presign → { videoUploadUrl, thumbnailUploadUrl, ... }
  POST /api/battles/:id/participate → { participantId, remainingBalance, ... }
- Media handling:
  - expo-image-picker: Pick video (15-60s, 100MB max)
  - expo-av: Generate thumbnail from first frame
  - axios: Direct PUT to presigned URL (not through API client)

UI/Flow:
1. BattleBrowseScreen: Display active battle card (title, description, entry fee, participants count), "Upload Entry" button
2. UploadScreen:
   - Media picker with duration/size validation
   - Show thumbnail preview
   - Entry fee confirmation modal: "Current balance: 30,000 → Entry fee: 5,000 → After entry: 25,000"
   - Upload progress indicator (0-100%)
   - Upload flow: Pick video → Generate thumbnail → Request presign → PUT video → PUT thumbnail → Submit participation
3. Success: Show toast "Entry submitted! Remaining balance: 25,000", navigate back to Battle tab
4. Error handling:
   - Insufficient points → Show modal with "Earn more points" CTA
   - File too large/wrong duration → Show validation error before upload
   - Network error → Retry option

Output:
- Screens: BattleBrowseScreen.tsx, UploadScreen.tsx (in src/screens/battles/)
- Hooks:
  - useActiveBattle (React Query query in src/hooks/queries/useBattles.ts)
  - usePresignUpload (mutation)
  - useParticipateBattle (mutation)
  - useMediaPicker (custom hook for picker logic in src/hooks/useMediaPicker.ts)
- Components:
  - BattleCard (src/components/battles/BattleCard.tsx)
  - EntryFeeModal (src/components/battles/EntryFeeModal.tsx)
  - UploadProgress (src/components/battles/UploadProgress.tsx)
- Utils: src/utils/media.ts (validateVideo, generateThumbnail, uploadToPresigned)
- Types: src/types/battle.types.ts

Sample flow:
BattleBrowseScreen → Tap "Upload Entry" → UploadScreen → Pick video → Validate (15-60s, <100MB) → Generate thumbnail → Show EntryFeeModal → Confirm → Upload video+thumbnail via presigned URLs → Submit participation → Toast + navigate back
```

### Implementation Checklist

#### Backend
- [ ] Install S3 SDK:
  ```bash
  pnpm add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
  ```
- [ ] Create S3 utility (`src/utils/s3.ts`):
  - [ ] `generatePresignedUploadUrl(key, contentType)` - PutObjectCommand + getSignedUrl
  - [ ] `getPublicUrl(key)` - Construct public URL
- [ ] Implement battle service:
  - [ ] `getActiveBattle()` - Query Prisma for status='active'
  - [ ] `createParticipation(battleId, userId, videoData)` - Prisma transaction (deduct points, insert participant, log transaction)
- [ ] Implement wallet service:
  - [ ] `deductPoints(userId, amount, type, description)` - Atomic update with transaction log
- [ ] Create battle controller:
  - [ ] `getActiveBattle` handler
  - [ ] `presignUpload` handler (generate 2 presigned URLs)
  - [ ] `participate` handler (call createParticipation service)
- [ ] Create battle routes with auth middleware
- [ ] Add auth middleware (`src/middleware/auth.ts`):
  ```typescript
  import jwt from 'jsonwebtoken';
  export const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ code: 'NO_TOKEN' });
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ code: 'INVALID_TOKEN' });
    }
  };
  ```
- [ ] Test with curl:
  ```bash
  # Get active battle
  curl http://localhost:3000/api/battles/active \
    -H "Authorization: Bearer YOUR_TOKEN"

  # Presign (replace battleId)
  curl -X POST http://localhost:3000/api/battles/BATTLE_ID/participants/presign \
    -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"fileName":"test.mp4","fileSize":50000000,"duration":30}'

  # Participate (after uploading to presigned URLs)
  curl -X POST http://localhost:3000/api/battles/BATTLE_ID/participate \
    -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"videoUrl":"https://...","thumbnailUrl":"https://...","duration":30,"fileSize":50000000}'
  ```
- [ ] Seed a test battle in Supabase:
  ```sql
  INSERT INTO "Battle" (id, title, description, category, status, "startDate", "endDate", "votingEndDate", "entryFee")
  VALUES ('test-battle-1', 'Test Battle', 'First test battle', 'dance', 'active', NOW(), NOW() + INTERVAL '7 days', NOW() + INTERVAL '8 days', 5000);
  ```

#### Frontend
- [ ] Install dependencies:
  ```bash
  npx expo install expo-image-picker expo-av
  ```
- [ ] Create media utilities (`src/utils/media.ts`):
  - [ ] `validateVideo(asset)` - Check duration 15-60s, size <100MB
  - [ ] `generateThumbnail(videoUri)` - Use expo-av to extract frame
  - [ ] `uploadToPresigned(presignedUrl, fileUri, onProgress)` - Axios PUT with progress
- [ ] Implement `useMediaPicker` hook:
  - [ ] Request permissions
  - [ ] Launch picker with video filter
  - [ ] Return asset with validation
- [ ] Create BattleBrowseScreen:
  - [ ] Fetch active battle with `useActiveBattle`
  - [ ] Display BattleCard component
  - [ ] "Upload Entry" button → navigate to UploadScreen
- [ ] Create UploadScreen:
  - [ ] Pick video button
  - [ ] Show thumbnail preview
  - [ ] EntryFeeModal with balance calculation
  - [ ] Upload flow orchestration:
    ```typescript
    const handleUpload = async () => {
      // 1. Validate video
      // 2. Generate thumbnail
      // 3. Request presign URLs
      // 4. Upload video to presigned URL (with progress)
      // 5. Upload thumbnail to presigned URL
      // 6. Submit participation
      // 7. Show success toast + navigate
    };
    ```
- [ ] Create React Query hooks:
  - [ ] `useActiveBattle()` query
  - [ ] `usePresignUpload()` mutation
  - [ ] `useParticipateBattle()` mutation
- [ ] Test on device (simulator can't access camera, use prerecorded video):
  - [ ] Pick video → validate duration
  - [ ] See entry fee modal with correct math
  - [ ] Upload succeeds → balance updates → toast shown

### Validation Gates (DoD)
- [ ] Backend: `GET /battles/active` returns seeded battle
- [ ] Backend: Presigned URLs are valid (can PUT with curl)
- [ ] Backend: Participation deducts 5000 points atomically
- [ ] Backend: Duplicate participation returns 400 error
- [ ] Backend: Insufficient balance returns 400 error
- [ ] Frontend: Can pick video and see thumbnail
- [ ] Frontend: Entry fee modal shows correct calculation
- [ ] Frontend: Upload progress indicator works
- [ ] Frontend: Success toast shows updated balance
- [ ] Database: `point_transactions` has 'battle_entry_fee' entry (-5000)
- [ ] Database: `battle_participants` has new row with videoUrl
- [ ] E2E: Full flow from browse → upload → confirmation works on iOS/Android

### Commit & PR
```bash
git add .
git commit -m "feat(slice2): Implement battle browse and video upload with 5k deduction"
git push origin feat/slice2-battle-upload
# Create PR to dev
```

---

## Day 5-7 — Reels Feed Skeleton & Voting Stub

### Branch
```bash
git checkout dev
git pull
git checkout -b feat/slice2-reels-voting-stub
```

### Contracts
Voting endpoint (from Day 1 OpenAPI):
- `POST /battles/:id/vote`

Zod schema (`wdb-api/src/schemas/battle.schema.ts`):
```typescript
export const voteSchema = z.object({
  participantId: z.string().cuid(),
});
```

### Claude Code Prompts

#### Backend - Voting Stub

**Copy this into Claude Code:**
```
Role: Express 5 + Prisma backend engineer
Goal: Implement voting endpoint with duplicate prevention and optimistic count

Constraints/Contracts:
- OpenAPI spec: POST /battles/:id/vote
- Request: { participantId: string }
- Response: { voteId: string, newVoteCount: number }
- Business rules:
  1. Check battle status = 'active' (battles with voting_closed/completed cannot be voted)
  2. Prevent duplicate: Check if BattleVote exists for (battleId, voterId)
  3. Prevent self-vote: participantId.userId != voterId
  4. Atomic operation: Insert BattleVote + increment BattleParticipant.votesCount
- Failure cases:
  - Already voted → 400 {code:'ALREADY_VOTED'}
  - Battle not active → 400 {code:'BATTLE_NOT_ACTIVE'}
  - Self-vote → 400 {code:'CANNOT_VOTE_OWN_ENTRY'}
  - Participant not found → 404
- Security:
  - voterId from JWT (req.user.id)

Output:
- Battle service update: src/services/battle.service.ts (castVote function with Prisma transaction)
- Battle controller update: src/controllers/battle.controller.ts (vote handler)
- Routes update: POST /battles/:id/vote
- Tests: src/controllers/__tests__/battle.controller.test.ts (duplicate vote, self-vote cases)

Sample request/response:
POST /battles/battle-id/vote
Request: {"participantId":"participant-id"}
Response: {"voteId":"vote-id","newVoteCount":42}
Error (already voted): {"code":"ALREADY_VOTED","message":"You have already voted in this battle"}
```

#### Frontend - Reels Feed with Gesture

**Copy this into Claude Code:**
```
Role: React Native + Reanimated + Gesture Handler engineer
Goal: Implement vertical reels feed with swipe left/right voting gesture

Contracts:
- API: GET /battles/:id/participants → [{ id, videoUrl, thumbnailUrl, user, votesCount }]
- API: POST /battles/:id/vote → { voteId, newVoteCount }
- Gesture: Swipe left = vote participant A, Swipe right = vote participant B (for 1v1 battles)
  - For multi-participant: Tap to vote (Phase 1 improvement)

UI/Flow:
1. BattleScreen with bottom tabs: "Vote" | "Results" (stub)
2. Vote tab: Full-screen vertical swipeable list (react-native-reanimated, gesture-handler)
   - Each item: Video player (expo-av Video component), participant info overlay, vote count
3. Swipe gesture:
   - Threshold: 100px horizontal swipe
   - Visual feedback: Semi-transparent "VOTED" overlay on swipe direction
   - On release: Call vote API → update local count optimistically
4. Video playback: Auto-play on active item, pause on scroll away
5. Error: Already voted → Show toast "You've already voted in this battle"

Output:
- Screens: BattleScreen.tsx with tab navigator (in src/screens/battles/)
- Components:
  - ReelsFeed.tsx (vertical scroll with gesture, in src/components/battles/)
  - ReelItem.tsx (video + overlay + gesture)
  - VoteButton.tsx (alternative to swipe, tap to vote)
- Hooks:
  - useBattleParticipants (React Query query)
  - useVote (React Query mutation with optimistic update)
- Utils: src/utils/video.ts (playback management)
- Types: src/types/battle.types.ts (Participant, Vote)

Sample flow:
BattleScreen → Vote tab → Vertical scroll through participants → Swipe right on participant → Optimistic vote count +1 → API call → If error (already voted), revert and show toast
```

### Implementation Checklist

#### Backend
- [ ] Implement `castVote` service in `src/services/battle.service.ts`:
  - [ ] Check battle is active
  - [ ] Check for existing vote (battleId + voterId)
  - [ ] Check participant belongs to battle
  - [ ] Check participant.userId != voterId
  - [ ] Prisma transaction: Insert BattleVote + increment BattleParticipant.votesCount
- [ ] Add vote controller handler
- [ ] Add vote route: `POST /battles/:battleId/vote` with auth middleware
- [ ] Test with curl:
  ```bash
  # Vote
  curl -X POST http://localhost:3000/api/battles/BATTLE_ID/vote \
    -H "Authorization: Bearer TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"participantId":"PARTICIPANT_ID"}'

  # Duplicate vote (should fail)
  curl -X POST http://localhost:3000/api/battles/BATTLE_ID/vote \
    -H "Authorization: Bearer TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"participantId":"PARTICIPANT_ID"}'
  ```

#### Frontend
- [ ] Install reanimated & gesture-handler (should already be installed)
- [ ] Create `useBattleParticipants` hook:
  ```typescript
  export const useBattleParticipants = (battleId: string) => {
    return useQuery({
      queryKey: ['battle-participants', battleId],
      queryFn: () => api.get(`/battles/${battleId}/participants`).then(r => r.data),
    });
  };
  ```
- [ ] Create `useVote` hook with optimistic update:
  ```typescript
  export const useVote = (battleId: string) => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (participantId: string) =>
        api.post(`/battles/${battleId}/vote`, { participantId }).then(r => r.data),
      onMutate: async (participantId) => {
        // Optimistic update: increment votesCount locally
        await queryClient.cancelQueries(['battle-participants', battleId]);
        const previous = queryClient.getQueryData(['battle-participants', battleId]);
        queryClient.setQueryData(['battle-participants', battleId], (old: any) =>
          old.map((p: any) => p.id === participantId ? { ...p, votesCount: p.votesCount + 1 } : p)
        );
        return { previous };
      },
      onError: (err, participantId, context) => {
        // Revert on error
        queryClient.setQueryData(['battle-participants', battleId], context.previous);
      },
      onSuccess: () => {
        queryClient.invalidateQueries(['battle-participants', battleId]);
      },
    });
  };
  ```
- [ ] Implement BattleScreen with tab navigator (Vote | Results)
- [ ] Implement ReelsFeed component:
  - [ ] Use FlatList or react-native-reanimated Carousel
  - [ ] Auto-play video on active index
  - [ ] Pause video on scroll away
- [ ] Implement swipe gesture on ReelItem:
  - [ ] PanGestureHandler with threshold
  - [ ] Animated overlay on swipe
  - [ ] Call vote mutation on swipe release
- [ ] Test on device:
  - [ ] Videos auto-play correctly
  - [ ] Swipe gesture triggers vote
  - [ ] Already voted error shows toast
  - [ ] Vote count updates optimistically

#### First EAS Preview Build
- [ ] Configure `app.json` / `app.config.js` with proper bundle identifier, app name
- [ ] Run build:
  ```bash
  cd wdb-app
  eas build --profile preview --platform ios
  eas build --profile preview --platform android
  ```
- [ ] Wait for build to complete (~10-20 min)
- [ ] Install on test device via QR code or download link
- [ ] Test full flow: Signup → Upload → Vote

### Validation Gates (DoD)
- [ ] Backend: Vote endpoint prevents duplicates
- [ ] Backend: Vote endpoint prevents self-votes
- [ ] Backend: Vote increments count atomically
- [ ] Frontend: Reels feed renders videos vertically
- [ ] Frontend: Videos auto-play on active item
- [ ] Frontend: Swipe gesture works smoothly
- [ ] Frontend: Optimistic update shows immediate feedback
- [ ] Frontend: Already voted toast appears on duplicate
- [ ] EAS build succeeds and is installable on iOS/Android
- [ ] E2E on device: Can vote, count updates, no duplicate votes

### Commit & PR
```bash
git add .
git commit -m "feat(slice2): Add reels feed with voting gesture + EAS preview build"
git push origin feat/slice2-reels-voting-stub
# Create PR to dev, merge after review
# Merge to main for first preview deployment
```

---

# WEEK 2: SLICE-3 + SLICE-4 + Integration

## Day 8-10 — SLICE-3: Voting Completion

### Branch
```bash
git checkout dev
git pull
git checkout -b feat/slice3-voting-complete
```

### Contracts (Extensions)
Add to OpenAPI:
- `GET /battles/:id/my-votes` - Get user's votes in a battle
- Battle participant response includes `hasVoted: boolean` field

### Claude Code Prompts

#### Backend - Vote Status & Tab Logic

**Copy this into Claude Code:**
```
Role: Express 5 + Prisma backend engineer
Goal: Add vote status endpoint and enhance participant response for tab filtering

Constraints/Contracts:
- New endpoint: GET /battles/:id/my-votes → [{ participantId, votedAt }]
- Update GET /battles/:id/participants response to include `hasVoted: boolean` for current user
- Business rules:
  1. my-votes returns all BattleVote records for (battleId, voterId=currentUser)
  2. participants response: For each participant, check if current user has voted (battle-level, not participant-level)
     - Actually, check if user voted FOR THIS BATTLE at all (one vote per battle)
     - Include field `userHasVotedInBattle: boolean` at top level, and `isVotedByUser: boolean` per participant
- Security: voterId from JWT

Output:
- Battle service: getMyVotes(battleId, userId), getParticipantsWithVoteStatus(battleId, userId)
- Battle controller: myVotes handler, update getParticipants to include vote status
- Routes: GET /battles/:id/my-votes
- Tests: Vote status logic

Sample response:
GET /battles/:id/participants
Response: {
  "userHasVotedInBattle": true,
  "participants": [
    {"id":"p1","votesCount":10,"isVotedByUser":true,...},
    {"id":"p2","votesCount":5,"isVotedByUser":false,...}
  ]
}
```

#### Frontend - Vote Tabs & Completed State

**Copy this into Claude Code:**
```
Role: React Native + React Query engineer
Goal: Implement "Pending" and "Completed" tabs for voting, with vote reaction animation

Contracts:
- API: GET /battles/:id/participants → { userHasVotedInBattle, participants }
- Tab logic: If userHasVotedInBattle=true, show "Completed" tab by default, else "Pending"
- Pending tab: Reels feed with voting enabled
- Completed tab: Show voted participant with "You voted for this!" badge, disable further voting

UI/Flow:
1. BattleScreen tabs: "Pending" | "Completed"
2. Pending tab:
   - Reels feed (from Day 5-7)
   - After vote → auto-switch to Completed tab with animation
3. Completed tab:
   - Show participant user voted for (single card, not scrollable)
   - Badge: "✓ You voted!" overlay
   - Show current vote count for this participant
   - Option: "View All Results" button (Phase 1 feature)
4. Vote reaction: Confetti/heart animation on successful vote

Output:
- Update BattleScreen.tsx with conditional tab rendering
- Components:
  - VotePendingTab.tsx (reels feed)
  - VoteCompletedTab.tsx (single voted participant card)
  - VoteReaction.tsx (animation component)
- Hooks:
  - Update useBattleParticipants to return userHasVotedInBattle
  - useVote to trigger tab switch on success
- Utils: src/utils/animations.ts (confetti/reaction)

Sample flow:
BattleScreen → Check userHasVotedInBattle → If true: show Completed tab, else: Pending tab
User votes → VoteReaction plays → Tab auto-switches to Completed → Shows voted participant
```

### Implementation Checklist

#### Backend
- [ ] Add `getMyVotes` service function
- [ ] Update `getParticipants` to include `userHasVotedInBattle` and `isVotedByUser` per participant
- [ ] Add route `GET /battles/:battleId/my-votes`
- [ ] Test:
  ```bash
  # Before voting
  curl http://localhost:3000/api/battles/BATTLE_ID/participants \
    -H "Authorization: Bearer TOKEN"
  # Should return userHasVotedInBattle: false

  # After voting
  curl -X POST http://localhost:3000/api/battles/BATTLE_ID/vote \
    -H "Authorization: Bearer TOKEN" \
    -d '{"participantId":"P_ID"}'

  curl http://localhost:3000/api/battles/BATTLE_ID/participants \
    -H "Authorization: Bearer TOKEN"
  # Should return userHasVotedInBattle: true, isVotedByUser: true for voted participant
  ```

#### Frontend
- [ ] Update `useBattleParticipants` to handle new response shape
- [ ] Create VotePendingTab (existing reels feed)
- [ ] Create VoteCompletedTab:
  - [ ] Filter participants to find `isVotedByUser: true`
  - [ ] Display single card with badge
- [ ] Update BattleScreen to conditionally render tabs based on `userHasVotedInBattle`
- [ ] Implement vote reaction animation (optional: use `lottie-react-native` for confetti)
- [ ] Update `useVote` mutation:
  ```typescript
  onSuccess: (data, participantId) => {
    // Play reaction
    // Switch to Completed tab
    navigation.setParams({ tab: 'completed' });
  }
  ```
- [ ] Test:
  - [ ] Fresh user sees Pending tab first
  - [ ] After vote, auto-switches to Completed
  - [ ] Completed tab shows correct participant
  - [ ] Reaction animation plays

#### Anti-Spam Stub (Simple Rate Limit)
- [ ] Backend: Add simple cooldown check (optional for Phase 0.5, can defer to Phase 1):
  - [ ] Check if user voted in last 5 seconds (in-memory cache or Redis)
  - [ ] Return 429 if too fast
- [ ] Frontend: Disable vote buttons for 2 seconds after vote (UI-level)

### Validation Gates (DoD)
- [ ] Backend: `my-votes` endpoint returns correct vote history
- [ ] Backend: `participants` includes `userHasVotedInBattle` field
- [ ] Frontend: Tabs render correctly based on vote status
- [ ] Frontend: Auto-switch to Completed after vote
- [ ] Frontend: Reaction animation plays
- [ ] Frontend: Completed tab shows voted participant with badge
- [ ] E2E: Vote flow → see reaction → see Completed tab

### Commit & PR
```bash
git add .
git commit -m "feat(slice3): Complete voting with tabs and reaction animation"
git push origin feat/slice3-voting-complete
# Create PR to dev
```

---

## Day 11-12 — SLICE-4: Profile, Wallet & Withdrawal

### Branch
```bash
git checkout dev
git pull
git checkout -b feat/slice4-wallet-withdrawal
```

### Contracts (Already Defined)
From Day 1 OpenAPI:
- `GET /wallet`
- `GET /wallet/transactions`
- `POST /wallet/withdraw`

Additional: Encryption for sensitive bank data

### Claude Code Prompts

#### Backend - Wallet & Withdrawal with Encryption

**Copy this into Claude Code:**
```
Role: Express 5 + Prisma + Crypto backend engineer
Goal: Implement wallet endpoints and withdrawal request with bank account encryption

Constraints/Contracts:
- OpenAPI spec: GET /wallet, GET /wallet/transactions, POST /wallet/withdraw
- Encryption:
  - Use Node.js crypto module (AES-256-GCM)
  - Encrypt accountNumber before storing in WithdrawalRequest
  - Store encryption key in env.ENCRYPTION_KEY (32-byte hex)
- Business rules:
  1. GET /wallet: Return pointsBalance, pointsOnHold, lifetimeEarned from user_wallets
  2. GET /wallet/transactions: Paginated list (limit/offset), order by createdAt DESC
  3. POST /wallet/withdraw:
     - Validate: amount ≥ 50,000
     - Check: pointsBalance - pointsOnHold ≥ amount
     - Atomic transaction:
       a. Increment pointsOnHold by amount
       b. Create WithdrawalRequest with encrypted accountNumber, status='pending'
       c. Insert PointTransaction (type='withdrawal_hold', amount negative)
     - Future processing (Phase 1): Admin approves → deduct from pointsBalance, decrement pointsOnHold
- Failure cases:
  - amount < 50000 → 400 {code:'BELOW_MINIMUM_WITHDRAWAL'}
  - Insufficient balance → 400 {code:'INSUFFICIENT_BALANCE'}
  - Pending withdrawal exists → 400 {code:'PENDING_WITHDRAWAL_EXISTS'}
- Security:
  - Encrypt accountNumber with AES-256-GCM, store IV + encrypted data
  - Never return decrypted accountNumber in responses

Output:
- Crypto utility: src/utils/crypto.ts (encryptField, decryptField)
- Wallet service: src/services/wallet.service.ts (getWallet, getTransactions, createWithdrawal)
- Wallet controller: src/controllers/wallet.controller.ts (wallet, transactions, withdraw)
- Routes: src/routes/wallet.routes.ts
- Env: Add ENCRYPTION_KEY to .env.example
- Tests: Encryption/decryption, withdrawal logic

Sample request/response:
POST /wallet/withdraw
Request: {"amount":50000,"bankName":"Kookmin Bank","accountNumber":"110-1234-5678","accountHolder":"John Doe"}
Response: {"requestId":"req-id","amount":50000,"status":"pending","estimatedProcessingDate":"2024-01-15"}
Error (insufficient): {"code":"INSUFFICIENT_BALANCE","message":"Insufficient balance. Available: 40000, Required: 50000"}
```

#### Frontend - Profile, Wallet & Withdrawal Screens

**Copy this into Claude Code:**
```
Role: React Native + React Query engineer
Goal: Implement Profile, Wallet, and Withdrawal screens with form validation

Contracts:
- API: GET /api/wallet → { pointsBalance, pointsOnHold, lifetimeEarned }
- API: GET /api/wallet/transactions?limit=20&offset=0 → { transactions, total }
- API: POST /api/wallet/withdraw → { requestId, status, ... }

UI/Flow:
1. ProfileScreen:
   - User avatar, username, displayName
   - Stats: Lifetime earned, current balance
   - Navigation: "Wallet" button → WalletScreen
2. WalletScreen:
   - Balance card: Available (pointsBalance), On Hold (pointsOnHold)
   - Transaction history (infinite scroll)
   - "Withdraw" button → WithdrawScreen
3. WithdrawScreen:
   - Form: Amount (number input), Bank Name (dropdown/text), Account Number, Account Holder
   - Validation:
     - Amount ≥ 50,000
     - Amount ≤ available balance
     - All fields required
   - Preview: "You will receive: ₩{amount}" (future: minus fees)
   - Confirm button → Submit
   - Success: Show modal "Withdrawal request submitted! Processing time: ~7 days" → navigate back
   - Error: Show error message (insufficient balance, pending withdrawal)

Output:
- Screens: ProfileScreen.tsx, WalletScreen.tsx, WithdrawScreen.tsx (in src/screens/profile/)
- Hooks:
  - useWallet (React Query query)
  - useTransactions (React Query infinite query)
  - useWithdraw (React Query mutation)
- Components:
  - BalanceCard (src/components/wallet/BalanceCard.tsx)
  - TransactionItem (src/components/wallet/TransactionItem.tsx)
  - WithdrawalForm (src/components/wallet/WithdrawalForm.tsx)
- Validation: src/utils/validation.ts (validateWithdrawal function)
- Types: src/types/wallet.types.ts

Sample flow:
ProfileScreen → Tap "Wallet" → WalletScreen → Tap "Withdraw" → WithdrawScreen → Fill form (amount ≥ 50k) → Preview → Confirm → Success modal → Navigate back
```

### Implementation Checklist

#### Backend
- [ ] Create crypto utility (`src/utils/crypto.ts`):
  ```typescript
  import crypto from 'crypto';

  const ALGORITHM = 'aes-256-gcm';
  const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex'); // 32 bytes

  export const encryptField = (text: string) => {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  };

  export const decryptField = (encrypted: string) => {
    const [ivHex, authTagHex, encryptedText] = encrypted.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  };
  ```
- [ ] Generate ENCRYPTION_KEY:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  # Add to .env: ENCRYPTION_KEY=<generated-key>
  ```
- [ ] Implement wallet service:
  - [ ] `getWallet(userId)`
  - [ ] `getTransactions(userId, limit, offset)`
  - [ ] `createWithdrawal(userId, amount, bankDetails)` - Prisma transaction
- [ ] Implement wallet controller handlers
- [ ] Create wallet routes with auth middleware
- [ ] Test:
  ```bash
  # Get wallet
  curl http://localhost:3000/api/wallet \
    -H "Authorization: Bearer TOKEN"

  # Get transactions
  curl "http://localhost:3000/api/wallet/transactions?limit=10&offset=0" \
    -H "Authorization: Bearer TOKEN"

  # Withdraw
  curl -X POST http://localhost:3000/api/wallet/withdraw \
    -H "Authorization: Bearer TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"amount":50000,"bankName":"Test Bank","accountNumber":"123-456-7890","accountHolder":"Test User"}'

  # Check database: accountNumber should be encrypted
  ```

#### Frontend
- [ ] Create ProfileScreen:
  - [ ] Fetch user data from auth store
  - [ ] Display stats (use `useWallet` hook)
  - [ ] "Wallet" button navigation
- [ ] Create WalletScreen:
  - [ ] BalanceCard with pointsBalance, pointsOnHold
  - [ ] Transaction history with infinite scroll (FlatList + `useTransactions`)
  - [ ] "Withdraw" button navigation
- [ ] Create WithdrawScreen:
  - [ ] Form with controlled inputs
  - [ ] Validation logic:
    ```typescript
    const validateWithdrawal = (amount: number, balance: number) => {
      if (amount < 50000) return 'Minimum withdrawal: ₩50,000';
      if (amount > balance) return 'Insufficient balance';
      return null;
    };
    ```
  - [ ] Preview calculation
  - [ ] Submit with `useWithdraw` mutation
  - [ ] Success modal with 7-day processing notice
- [ ] Implement hooks:
  - [ ] `useWallet()` query
  - [ ] `useTransactions(limit, offset)` infinite query
  - [ ] `useWithdraw()` mutation with optimistic update (increment pointsOnHold)
- [ ] Test:
  - [ ] Wallet shows correct balance
  - [ ] Transaction history loads
  - [ ] Withdrawal form validates correctly
  - [ ] Successful withdrawal updates balance

### Validation Gates (DoD)
- [ ] Backend: Wallet endpoint returns correct balances
- [ ] Backend: Transactions paginated correctly
- [ ] Backend: Withdrawal encrypts account number
- [ ] Backend: Withdrawal increments pointsOnHold atomically
- [ ] Backend: Withdrawal rejects amount < 50k
- [ ] Frontend: Profile screen displays user stats
- [ ] Frontend: Wallet screen shows balance and transactions
- [ ] Frontend: Withdrawal form validates inputs
- [ ] Frontend: Withdrawal success modal appears
- [ ] Database: `withdrawal_requests.accountNumber` is encrypted (check directly)
- [ ] E2E: Complete withdrawal flow from profile → wallet → withdraw → success

### Commit & PR
```bash
git add .
git commit -m "feat(slice4): Implement wallet, transactions, and withdrawal with encryption"
git push origin feat/slice4-wallet-withdrawal
# Create PR to dev
```

---

## Day 13-14 — Integration, E2E Testing & Deployment

### Branch
```bash
git checkout dev
git pull
git checkout -b feat/integration-e2e
```

### Goals
1. End-to-end manual testing of full user journey
2. Backend integration tests for critical paths
3. Sentry setup for crash tracking
4. Final EAS build for TestFlight/Internal Testing
5. Beta onboarding guide

### Implementation Checklist

#### Backend Integration Tests
- [ ] Setup Vitest with test database:
  ```typescript
  // vitest.config.ts
  import { defineConfig } from 'vitest/config';

  export default defineConfig({
    test: {
      globals: true,
      environment: 'node',
      setupFiles: './src/tests/setup.ts',
    },
  });
  ```
- [ ] Create test setup (`src/tests/setup.ts`):
  - [ ] Connect to test database (separate from dev)
  - [ ] Reset database before each test suite
- [ ] Write integration tests (`src/tests/integration/`):
  - [ ] `auth.test.ts`: Signup → verify 30k points, Login → get token
  - [ ] `battle.test.ts`: Upload → verify 5k deduction, Vote → verify duplicate prevention
  - [ ] `wallet.test.ts`: Withdraw → verify pointsOnHold increment, encryption
- [ ] Run tests:
  ```bash
  pnpm test
  ```
- [ ] Ensure all tests pass

#### Frontend Error Tracking (Sentry)
- [ ] Install Sentry:
  ```bash
  cd wdb-app
  npx expo install @sentry/react-native
  ```
- [ ] Initialize in `App.tsx`:
  ```typescript
  import * as Sentry from '@sentry/react-native';

  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    enableInExpoDevelopment: false,
    debug: __DEV__,
  });
  ```
- [ ] Test crash reporting (throw error in dev, check Sentry dashboard)

#### E2E Manual Test Plan
Create checklist document (`claudedocs/E2E_TEST_PLAN.md`):

```markdown
# Phase 0.5 E2E Test Plan

## Test Environment
- [ ] Backend deployed to Railway/Render
- [ ] Frontend EAS build installed on iOS device
- [ ] Frontend EAS build installed on Android device
- [ ] Test user accounts created

## User Journey 1: New User Signup
- [ ] Open app → See onboarding (3 slides)
- [ ] Tap "Get Started" → Navigate to Login
- [ ] Tap "Sign Up"
- [ ] Enter email, password, username
- [ ] Submit → See toast "30,000 points credited"
- [ ] Navigate to Wallet → Verify balance = 30,000
- [ ] Check transaction history → See "Signup Bonus +30,000"

## User Journey 2: Battle Participation
- [ ] Navigate to Battle tab
- [ ] See active battle card
- [ ] Tap "Upload Entry"
- [ ] Pick video (15-60s, <100MB)
- [ ] See thumbnail preview
- [ ] See entry fee modal: "30,000 → -5,000 → 25,000"
- [ ] Confirm → Upload starts
- [ ] See progress indicator
- [ ] Upload completes → Toast "Entry submitted! Remaining: 25,000"
- [ ] Navigate back to Battle → See participant count +1
- [ ] Navigate to Wallet → Verify balance = 25,000
- [ ] Check transaction history → See "Battle Entry Fee -5,000"

## User Journey 3: Voting
- [ ] Navigate to Battle tab → Vote subtab
- [ ] See reels feed (vertical scroll)
- [ ] Videos auto-play
- [ ] Swipe right on a participant
- [ ] See vote reaction animation
- [ ] Auto-switch to Completed tab
- [ ] See voted participant with "You voted!" badge
- [ ] Try to vote again → See toast "Already voted"
- [ ] Navigate to Results (stub) → See all participants

## User Journey 4: Withdrawal
- [ ] Earn enough points to reach 50,000 (manually credit via DB for testing)
- [ ] Navigate to Profile → Wallet
- [ ] See balance ≥ 50,000
- [ ] Tap "Withdraw"
- [ ] Enter amount = 50,000
- [ ] Enter bank name, account number, account holder
- [ ] See preview "You will receive: ₩50,000"
- [ ] Submit → Success modal "Processing time: ~7 days"
- [ ] Navigate back → Wallet shows pointsOnHold = 50,000
- [ ] Available balance = (total - 50,000)

## Edge Cases
- [ ] Insufficient balance for battle entry → Error toast
- [ ] Insufficient balance for withdrawal → Error message
- [ ] Duplicate vote → Error toast
- [ ] Invalid video (too short/long) → Validation error
- [ ] Network error during upload → Retry option
- [ ] App crash → Sentry captures error (check dashboard)

## Performance
- [ ] App launch time < 3 seconds
- [ ] Video playback smooth (no stuttering)
- [ ] Upload progress responsive
- [ ] Crash rate < 1% (check Sentry)

## Platform-Specific
- [ ] iOS: Permissions (camera, photo library) requested correctly
- [ ] Android: Permissions requested correctly
- [ ] iOS: SecureStore persists token across restarts
- [ ] Android: SecureStore persists token across restarts
```

- [ ] Execute full E2E test plan on both platforms
- [ ] Document any bugs/issues
- [ ] Fix critical (P0) bugs before deployment

#### Final EAS Build & Deployment
- [ ] Backend: Merge `dev` → `main` for production deployment
  ```bash
  git checkout main
  git merge dev
  git push origin main
  # Verify Railway/Render auto-deploys
  ```
- [ ] Update frontend API URL to production:
  ```bash
  # wdb-app/.env
  EXPO_PUBLIC_API_URL=https://api.wdb.app/api
  ```
- [ ] Build production EAS:
  ```bash
  cd wdb-app
  eas build --profile production --platform all
  ```
- [ ] Submit to TestFlight (iOS):
  ```bash
  eas submit --platform ios
  ```
- [ ] Submit to Google Play Internal Testing (Android):
  ```bash
  eas submit --platform android
  ```
- [ ] Wait for review/processing (~1-48 hours)

#### Beta Onboarding Guide
- [ ] Create `claudedocs/BETA_ONBOARDING.md`:
  ```markdown
  # WDB Beta Testing Guide

  Welcome to the WDB beta! Thanks for helping us test.

  ## Installation

  ### iOS (TestFlight)
  1. Install TestFlight from App Store
  2. Open this link on your iPhone: [TestFlight Link]
  3. Tap "Accept" → "Install"

  ### Android (Internal Testing)
  1. Open this link on your Android device: [Google Play Internal Testing Link]
  2. Tap "Become a Tester" → "Download"

  ## Getting Started
  1. Open app → Complete onboarding
  2. Sign up with your email
  3. You'll receive 30,000 points automatically!

  ## Testing Focus Areas
  - Upload a video to the active battle
  - Vote for your favorite participants
  - Check your wallet and transaction history
  - Try requesting a withdrawal (min 50,000 points)

  ## Known Issues
  - [List any known bugs]

  ## Feedback
  Please report bugs or suggestions via:
  - Email: beta@wdb.app
  - Form: [Google Form Link]

  ## FAQ
  Q: What are points for?
  A: Points are earned by winning battles and can be withdrawn as real money.

  Q: How long does withdrawal take?
  A: ~7 business days (Phase 1 feature, not yet active in beta).
  ```
- [ ] Share guide with beta testers (50 people)

#### Monitoring & Logging Setup
- [ ] Backend: Verify Pino logging is working (check Railway/Render logs)
- [ ] Frontend: Verify Sentry is capturing errors (trigger test crash)
- [ ] Set up crash alerts (Sentry → Slack/Email)
- [ ] Set up uptime monitoring for API (optional: UptimeRobot, Pingdom)

### Validation Gates (Phase 0.5 Completion)
- [ ] All 4 slices completed and merged to `main`
- [ ] Backend deployed to production
- [ ] Frontend deployed to TestFlight + Google Play Internal Testing
- [ ] E2E test plan 100% passed on both platforms
- [ ] Integration tests passing (auth, battle, wallet)
- [ ] Sentry capturing crashes (<1% crash rate)
- [ ] 50 beta testers invited and onboarded
- [ ] Beta feedback form active
- [ ] Known issues documented

### Commit & Celebrate 🎉
```bash
git add .
git commit -m "feat: Phase 0.5 complete - E2E tested and deployed to beta"
git push origin feat/integration-e2e
# Create final PR to main
# Merge and deploy!
```

---

# Appendix: Quick Reference

## Daily Standup Template
```markdown
## Day X - [Slice/Phase]

### Yesterday
- [What was completed]

### Today
- [ ] Task 1
- [ ] Task 2

### Blockers
- [Any issues or dependencies]

### DoD Checklist
- [ ] Feature works locally
- [ ] Tests pass
- [ ] PR created
```

## Contract Definition Checklist
Before asking Claude to implement:
- [ ] OpenAPI spec written for all endpoints
- [ ] Prisma schema updated with required models
- [ ] Zod schemas created for request/response validation
- [ ] Sample request/response JSON prepared
- [ ] Error cases enumerated with error codes
- [ ] Business rules documented clearly
- [ ] Security requirements specified (auth, encryption, etc.)

## Claude Code Prompt Template
```
Role: [Backend/Frontend + Tech Stack]
Goal: [What to implement]

Constraints/Contracts:
- OpenAPI/API spec: [Endpoints and schemas]
- Business rules: [Numbered list of requirements]
- Failure cases: [Error scenarios with codes]
- Security: [Auth, validation, encryption notes]

Output:
- [List of files/functions to generate]
- [Types to define]
- [Tests to create]

Sample request/response:
[JSON examples]
```

## Testing Shortcuts
```bash
# Backend - Quick API test
curl -X POST http://localhost:3000/api/endpoint \
  -H "Authorization: Bearer $(cat token.txt)" \
  -H "Content-Type: application/json" \
  -d @request.json

# Frontend - Quick rebuild
npx expo start --clear

# Database - Reset for testing
pnpm db:migrate reset
pnpm db:migrate dev
```

## Git Workflow Shortcuts
```bash
# Start new feature
git checkout dev && git pull && git checkout -b feat/name

# Quick commit
git add . && git commit -m "feat: description"

# Push and create PR
git push origin HEAD && gh pr create --base dev

# Merge to dev (after PR approval)
gh pr merge --squash
```

## Environment Variables Reference
```bash
# Backend (.env)
DATABASE_URL=postgresql://...
JWT_SECRET=...
ENCRYPTION_KEY=...
S3_ENDPOINT=...
S3_BUCKET=...
S3_ACCESS_KEY=...
S3_SECRET_KEY=...

# Frontend (.env)
EXPO_PUBLIC_API_URL=http://localhost:3000/api
EXPO_PUBLIC_SENTRY_DSN=...
```

---

**Phase 0.5 Complete! 🚀**

You now have:
- ✅ Full vertical slices (Auth → Battle → Voting → Wallet)
- ✅ Contracts-first development workflow
- ✅ Claude Code integration templates
- ✅ Production deployment (TestFlight + Internal Testing)
- ✅ 50 beta testers onboarded
- ✅ E2E tested on iOS/Android
- ✅ Quality gates (tests, logging, monitoring)

**Next Steps (Phase 1)**:
- Admin panel for battle management
- Withdrawal processing automation
- Advanced voting (multi-participant battles)
- Leaderboards and rankings
- Push notifications
- Social features (follow, share)

**Keep the momentum! Every slice complete = validated learning.** 💪
