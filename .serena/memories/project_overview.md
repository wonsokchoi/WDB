# WDB Project Overview

## Project Status
**Phase**: 0.5 - Day 1 Complete ✅
**Date**: 2025-10-23
**Strategy**: Vertical Slice Development (Contracts-first)

## Architecture
- **Backend**: Express 5 + Prisma + Supabase PostgreSQL
- **Frontend**: Expo SDK 50 + React Navigation + NativeWind + React Query
- **Database**: Supabase PostgreSQL
- **Auth**: JWT (jsonwebtoken)
- **Storage**: Planned - S3/R2 for video uploads

## Completed Features (Day 1)
✅ Backend scaffolding with Express 5 + TypeScript + Prisma
✅ Email authentication (signup/login) with JWT
✅ Automatic wallet creation with 30,000 points signup bonus
✅ Wallet endpoint for balance and transaction history
✅ Frontend scaffolding with Expo + React Navigation
✅ Onboarding flow + Login screen
✅ Token persistence with SecureStore
✅ API client with axios + automatic token injection

## Database Schema
- **User**: email, passwordHash, nickname, provider
- **UserWallet**: pointsBalance, pointsEarnedTotal, pointsSpentTotal
- **PointTransaction**: userId, amount, type, description

## API Endpoints
- POST /api/auth/signup/email - Email signup with 30k bonus
- POST /api/auth/login/email - Email login
- GET /api/wallet - Get wallet balance and recent transactions

## Next Steps (Day 2)
- [ ] SLICE-1 completion: Social auth (Google/Apple/Kakao)
- [ ] Battle schema and endpoints
- [ ] Video upload with presigned URLs
- [ ] Entry fee deduction (5,000 points)
