# WDB - Video Battle Platform

**Phase 0.5 MVP** | 수직 슬라이스 전략 | Day 1 Complete ✅

웹3 기반 동영상 배틀 플랫폼 - 사용자가 동영상을 업로드하고 투표하며 포인트를 획득하는 소셜 플랫폼

---

## 🏗️ 아키텍처

### 기술 스택
- **Backend**: Express 5 + Prisma + Supabase PostgreSQL + TypeScript
- **Frontend**: Expo SDK 50 + React Navigation + NativeWind + React Query + Zustand
- **Auth**: JWT (jsonwebtoken) + SecureStore
- **Database**: Supabase PostgreSQL
- **Storage**: S3/Cloudflare R2 (계획 중)

### 완료된 기능 (Day 1 ✅)
- ✅ Backend 스캐폴딩 (Express + TypeScript + Prisma)
- ✅ 이메일 회원가입/로그인 API
- ✅ 자동 지갑 생성 (가입 시 30,000P 지급)
- ✅ JWT 인증 시스템
- ✅ 지갑 조회 API
- ✅ Frontend 스캐폴딩 (Expo + React Navigation)
- ✅ 온보딩 + 로그인 화면
- ✅ 토큰 저장 (SecureStore)
- ✅ API 클라이언트 설정

---

## 🚀 빠른 시작

### 사전 요구사항
- Node.js v18+
- pnpm v8+ (또는 npm)
- Supabase 계정 (무료)
- Expo CLI
- Xcode 14+ (iOS) 또는 Android Studio (Android)

### 백엔드 설정 (wdb-api)

**1. 의존성 설치**
```bash
cd wdb-api
pnpm install
```

**2. 환경 변수 (.env)**
```bash
DATABASE_URL="postgresql://user:password@host:5432/database"
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=4000
```

**3. 데이터베이스 마이그레이션**
```bash
pnpm prisma generate
pnpm prisma migrate dev
```

**4. 서버 실행**
```bash
pnpm dev
# http://localhost:4000
```

**5. API 테스트**
```bash
# 회원가입
curl -X POST http://localhost:4000/api/auth/signup/email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@wdb.app","password":"test1234","nickname":"testuser"}'

# 지갑 조회
curl http://localhost:4000/api/wallet \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 프론트엔드 설정 (wdb-app)

**1. 의존성 설치**
```bash
cd wdb-app
pnpm install
```

**2. 환경 변수 (.env)**
```bash
EXPO_PUBLIC_API_URL=http://localhost:4000/api
```

**3. 앱 실행**
```bash
pnpm start
# 그리고 i (iOS) 또는 a (Android) 입력
```

---

## 📚 문서

- **[WORKFLOW_PHASE_0.5.md](./WORKFLOW_PHASE_0.5.md)** - 2주 개발 워크플로우
- **[docs/PHASE_0.5_ROADMAP.md](docs/PHASE_0.5_ROADMAP.md)** - 로드맵
- **[docs/PHASE_0.5_IA.md](docs/PHASE_0.5_IA.md)** - 화면 구조

---

## 🎯 Phase 0.5 핵심 기능

### 1. 인증 시스템
- 소셜 로그인 (카카오, 구글, 네이버)
- 이메일/비밀번호 회원가입
- 첫 가입 보너스: 30,000P
- 온보딩 화면 (3개 슬라이드)

### 2. 주간 배틀 ⭐
- **무제한 참가**: 영상당 5,000P 비용
- 투표 시스템 (좌우 스와이프)
- 공정한 투표 (반응 숨김)
- 순위별 보상 지급

### 3. 포인트 시스템 💰
- 잔액 조회 및 거래 내역
- **출금 최소 금액**: 50,000P
- 보상 체계:
  - 1등: 100,000P
  - 2등: 50,000P (2명)
  - 3등: 30,000P (3명)
  - 투표 참여 + 과반수 일치: +500P

---

## 🏗️ 프로젝트 구조

```
WDB/
├── README.md                    # 프로젝트 개요
├── docs/                        # 문서
│   ├── PHASE_0.5_ROADMAP.md    # 개발 로드맵
│   ├── PHASE_0.5_IA.md         # 화면 구조
│   ├── PHASE_0.5_UPDATES.md    # 최신 변경사항
│   ├── WDB_MASTER_PLAN.md      # 마스터 플랜
│   ├── wdb_ia_v_1.md           # IA v1
│   └── AUTHENTICATION_SYSTEM.md # 인증 시스템
├── backend/                     # 백엔드 (Node.js + Express)
├── mobile/                      # 모바일 앱 (React Native Expo)
└── database/                    # 데이터베이스 스키마
```

---

## 📅 개발 타임라인

### Week 1 (Day 1-7)
- [ ] 프로젝트 셋업 (Expo + Backend)
- [ ] 온보딩 화면 (3개 슬라이드)
- [ ] 인증 시스템 (소셜 + 이메일)
- [ ] 배틀 API (무제한 참가 지원)
- [ ] 포인트 시스템 (차감 로직)

### Week 2 (Day 8-14)
- [ ] 배틀 화면 (릴스 피드)
- [ ] 업로드 화면 (참가 비용 안내)
- [ ] 투표 시스템 (좌우 스와이프)
- [ ] 프로필 & 지갑 화면
- [ ] 출금 시스템 (최소 50,000P)

### Week 3 (배포 & 1차 배틀)
- [ ] TestFlight 배포 (iOS)
- [ ] Internal Testing (Android)
- [ ] 베타 테스터 50명
- [ ] 1차 배틀 진행

---

## 🚀 최신 변경사항 (v0.5.1)

### 핵심 변경
1. **배틀 참가**: 1인 1참가 → 무제한 참가 (영상당 5,000P)
2. **출금 최소 금액**: 10,000P → 50,000P
3. **온보딩 강화**: 플랫폼 철학 전달 (3개 슬라이드)

### UI 개선
- 참가 비용 안내 모달 추가
- 출금 불가 모달 추가 (잔액 부족 시)
- 추가 참가 가능 여부 표시

---

## 🎯 시작하기

상세한 내용은 각 문서를 참조하세요:
- 개발 계획: [PHASE_0.5_ROADMAP.md](docs/PHASE_0.5_ROADMAP.md)
- 화면 구조: [PHASE_0.5_IA.md](docs/PHASE_0.5_IA.md)
- 변경사항: [PHASE_0.5_UPDATES.md](docs/PHASE_0.5_UPDATES.md)

---

**Last Updated**: 2025-10-22
**Version**: 0.5.1
**Status**: 🟢 Ready to Start
