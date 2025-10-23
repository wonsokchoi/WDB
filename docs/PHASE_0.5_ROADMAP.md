# Phase 0.5 Roadmap: Weekly Dance Battle MVP

> 🎯 **목표**: 2주 내 Weekly Dance Battle 앱 배포 (iOS + Android)
> 📱 **플랫폼**: React Native (Expo)
> 🚀 **전략**: 핵심 기능만 빠르게 출시 → 점진적 업데이트

---

## 📋 목차

1. [프로젝트 개요](#-프로젝트-개요)
2. [Phase 0.5 범위](#-phase-05-범위)
3. [기술 스택](#-기술-스택)
4. [개발 타임라인](#-개발-타임라인)
5. [핵심 기능](#-핵심-기능)
6. [데이터베이스 설계](#-데이터베이스-설계)
7. [API 설계](#-api-설계)
8. [배포 전략](#-배포-전략)

---

## 🎯 프로젝트 개요

### 비전
**댄서들이 주간 배틀에 참여하고 포인트를 획득할 수 있는 최소 기능 앱**

### Phase 0.5 핵심 전략
```
Week 1-2: MVP 개발
    ↓
Week 3: 1차 배틀 진행 (베타 테스터 50명)
    ↓
Week 4: 피드백 반영 + 정식 출시
    ↓
Week 5+: 데이터 수집 → 알고리즘 개발 → 홈 피드 오픈
```

### 성공 지표 (1차 배틀 기준)
- ✅ 참가자: 최소 30명
- ✅ 투표율: 80% 이상
- ✅ 앱 크래시율: <1%
- ✅ 포인트 지급 정확도: 100%

---

## 📦 Phase 0.5 범위

### ✅ 포함 기능 (Must Have)

#### 1. 인증
- 소셜 로그인 (카카오, 구글, 네이버)
- 플랫폼 전용 회원가입 (이메일 + 비밀번호)
- 첫 로그인 30,000 포인트 자동 지급
- 온보딩 화면 (3개 슬라이드): 실력으로 증명 → 무제한 도전 → 실질적 보상

#### 2. 주간 배틀 ⭐ 핵심 변경
- **무제한 참가 시스템**: 영상당 5,000P 참가 비용 (기존: 1인 1참가)
- 배틀 참가 영상 업로드 (15-60초)
- 투표 시스템 (좌우 스와이프)
- 투표 전: 다른 반응 숨김 (순수 판단) 2개의 탭으로 구분해서 진행 (투표 진행중 탭, 투표 완료 탭, 투표 완료 탭만 다른 반응(좋아요, 댓글, 공유수, 등 볼 수 있음))
- 투표 후: 좋아요/댓글 수 공개
- 순위 발표 및 포인트 지급

#### 3. 포인트 시스템 💰 변경사항
- 포인트 잔액 조회
- 획득/사용 내역
- **출금 요청**: 최소 50,000P (기존: 10,000P), 7일 대기
- 보상 체계:
  - 첫 로그인: 30,000 포인트
  - **배틀 참가 비용**: 영상당 5,000 포인트 (변경)
  - 1등: 100,000 포인트
  - 2등: 50,000 포인트 (2명)
  - 3등: 30,000 포인트 (3명)
  - 투표 참여 + 과반수 일치: +500 포인트
  - 포인트 현금화 서비스로 진행: PG 대행사 이용 할 것

#### 4. 릴스 화면
- **배틀 화면**: 투표 예정/투표 완료 탭 전환
- **히스토리 화면**: 1차 배틀 후 오픈 (과거 배틀 결과)

#### 5. 기본 화면
- 검색 화면 (사용자/해시태그)
- 게시글 추가 화면 (배틀 참가용)
- 프로필 화면 (포인트 잔액, 참여 내역)
- 상점 화면 (Phase 1에서 구현 예정 - 빈 화면)

### ❌ 제외 기능 (Phase 1+)

- 홈 피드 (개인화 면고리즘) → 1차 배틀 데이터 수집 후 1차 베틀 후 오픈
- 상점 기능 → Phase 1
- 팔로우/팔로잉 → Phase 1
- DM → Phase 1
- 고급 영상 편집 → Phase 1
- NFT/블록체인 → Phase 2

---

## 🏗️ 기술 스택

### Frontend (React Native)
```typescript
{
  "platform": "Expo (SDK 50+)",
  "language": "TypeScript",
  "navigation": "React Navigation 6",
  "state": "React Query + Zustand",
  "ui": "NativeWind (Tailwind for RN)",
  "video": "expo-av + expo-video-thumbnails",
  "auth": "react-native-kakao-login, @react-native-google-signin/google-signin",
  "gestures": "react-native-gesture-handler + react-native-reanimated"
}
```

### Backend (Node.js)
```typescript
{
  "runtime": "Node.js 20 LTS",
  "framework": "Express.js 5",
  "database": "PostgreSQL 16 (Supabase)",
  "orm": "Prisma 6",
  "auth": "JWT + OAuth2",
  "storage": "AWS S3 / Cloudflare R2",
  "video": "FFmpeg (썸네일 생성)"
}
```

### 인프라
```yaml
Frontend:
  - Development: Expo Go
  - Production: EAS Build (iOS + Android)

Backend:
  - Database: Supabase
  - API: Railway / Render
  - Storage: Cloudflare R2 (무료 10GB)

CI/CD:
  - GitHub Actions
  - EAS Submit (App Store + Google Play)
```

---

## ⏱️ 개발 타임라인 (2주)

### Week 1: 핵심 인프라 (Day 1-7)

#### Day 1-2: 프로젝트 셋업
```bash
✅ Expo 프로젝트 생성 + TypeScript 설정
✅ React Navigation 구조 (Auth/Main Stack)
✅ NativeWind 설정
✅ 백엔드 API 기본 구조
✅ PostgreSQL 스키마 설계
```

#### Day 3-4: 인증 시스템
```bash
✅ 소셜 로그인 통합 (카카오, 구글, 네이버)
✅ 이메일/비밀번호 회원가입
✅ JWT 토큰 관리
✅ 첫 로그인 30,000 포인트 지급
```

#### Day 5-7: 배틀 시스템 백엔드
```bash
✅ 배틀 생성/조회 API
✅ 배틀 참가 API (영상 업로드 → S3)
✅ 투표 API (1인 1표, 중복 방지)
✅ 포인트 지급 로직 (Cron Job)
```

### Week 2: UI 구현 (Day 8-14)

#### Day 8-10: 배틀 화면
```bash
✅ 배틀 릴스 피드 (세로 스와이프)
✅ 좌우 스와이프 투표 UI
✅ 투표 전/후 UI 분기 (반응 숨김/공개)
✅ 참가 영상 업로드 플로우
```

#### Day 11-12: 포인트 & 프로필
```bash
✅ 포인트 잔액 조회
✅ 거래 내역 리스트
✅ 출금 요청 폼
✅ 프로필 편집
```

#### Day 13-14: 통합 테스트 & 배포
```bash
✅ E2E 테스트 (배틀 참가 → 투표 → 포인트 지급)
✅ iOS TestFlight 배포
✅ Android Internal Testing 배포
✅ 베타 테스터 초대 (50명)
```

---

## 🎨 핵심 기능 상세

### 0. 온보딩 화면 (3개 슬라이드)

#### 플랫폼 철학 전달
```
Slide 1: 실력으로 증명하라
- 주간 배틀에서 실력을 증명
- 참가는 누구나 가능
- 우승은 실력자에게
- 공정한 투표 시스템 (반응 숨김)

Slide 2: 무제한 도전 시스템
- 원하는 만큼 영상 참가 가능
- 영상당 5,000P 참가 비용
- 더 많이 도전할수록 우승 확률 UP
- 첫 가입 보너스 30,000P → 6개 영상 참가 가능

Slide 3: 실질적 보상 시스템
- 1등: 100,000P / 2등: 50,000P (2명) / 3등: 30,000P (3명)
- 50,000P부터 현금 출금
- 투표 참여 + 과반수 일치 → +500P
```

### 1. 회원가입/로그인

#### 소셜 로그인 플로우 (sso 제공 하고 싶음)
```
1. 사용자 "카카오로 시작하기" 버튼 클릭
2. 카카오 OAuth 인증
3. 백엔드로 Access Token 전송
4. 백엔드:
   - 카카오 API로 사용자 정보 조회
   - DB에 사용자 없으면 생성 + 30,000 포인트 지급
   - JWT 토큰 발급
5. 앱에 JWT 저장 (SecureStore)
6. 메인 화면으로 이동
```

#### 이메일 회원가입 플로우 (핸드폰 인증 진행하고 싶음)
```
1. 이메일, 비밀번호, 닉네임 입력
2. 이메일 중복 체크
3. 비밀번호 해싱 (bcrypt)
4. DB에 사용자 생성 + 30,000 포인트 지급
5. 자동 로그인 (JWT 발급)
```

### 2. Weekly Battle

#### 배틀 생성 (관리자)
```typescript
interface Battle {
  id: string;
  title: string; // "Week 1: Popping Battle"
  theme: string; // "Robot Style 중심"
  description: string;
  startDate: Date; // 월요일 00:00
  endDate: Date; // 금요일 23:59 (참가 마감)
  votingEndDate: Date; // 일요일 23:59 (투표 마감)
  status: 'upcoming' | 'active' | 'voting' | 'completed';
  prizes: {
    first: 100000,
    second: 50000, // 2명
    third: 30000 // 3명
  };
}
```

#### 배틀 참가 (무제한 시스템)
```
1. 사용자 "배틀 참가" 버튼
2. 잔액 확인 (최소 5,000P 필요)
3. 영상 촬영 또는 갤러리 선택 (15-60초)
4. 썸네일 자동 생성 (첫 프레임)
5. 제목, 설명 입력 (선택)
6. 참가 비용 안내 모달:
   - 참가 비용: 5,000P
   - 현재 잔액: XX,XXXP
   - 참가 후 잔액: XX,XXXP
7. 업로드 → S3 저장
8. 백엔드:
   - 잔액 5,000P 차감
   - battle_participants 테이블에 추가
   - point_transactions 거래 기록
9. "참가 완료! 5,000P 차감" 토스트
10. 추가 참가 가능 여부 표시
```

#### 투표 시스템
```typescript
// 투표 화면 UI 상태
interface VoteState {
  hasVoted: boolean; // 이미 투표했는지
  showReactions: boolean; // 좋아요/댓글 수 표시 여부
}

// 투표 전: showReactions = false
<ReelsCard
  video={video}
  showLikes={false}
  showComments={false}
  onSwipeLeft={() => vote('dislike')}
  onSwipeRight={() => vote('like')}
/>

// 투표 후: showReactions = true
<ReelsCard
  video={video}
  showLikes={true}
  showComments={true}
  votedStatus="liked" // 좌우 아이콘 표시
/>
```

#### 투표 검증 로직
```typescript
// POST /api/battles/:id/vote
async function vote(battleId, postId, userId, voteType) {
  // 1. 중복 투표 체크
  const existingVote = await db.battleVotes.findUnique({
    where: { battleId_userId: { battleId, userId } }
  });

  if (existingVote) {
    throw new Error('이미 투표하셨습니다');
  }

  // 2. 투표 기록
  await db.battleVotes.create({
    data: { battleId, postId, userId, voteType }
  });

  // 3. 투표 수 업데이트
  await db.battleParticipants.update({
    where: { battleId_postId: { battleId, postId } },
    data: { votesCount: { increment: 1 } }
  });

  // 4. 과반수 일치 보너스 (배틀 종료 후 계산)
  // Cron Job에서 처리
}
```

#### 순위 계산 및 포인트 지급 (Cron)
```typescript
// Cron Job: 일요일 23:59 실행
async function calculateBattleResults(battleId: string) {
  // 1. 참가자 목록 가져오기
  const participants = await db.battleParticipants.findMany({
    where: { battleId },
    orderBy: { votesCount: 'desc' }
  });

  // 2. 순위 및 포인트 지급
  for (let i = 0; i < participants.length; i++) {
    const rank = i + 1;
    let prizePoints = 0;

    if (rank === 1) prizePoints = 100000;
    else if (rank === 2 || rank === 3) prizePoints = 50000;
    else if (rank === 4 || rank === 5 || rank === 6) prizePoints = 30000;

    if (prizePoints > 0) {
      await db.battleParticipants.update({
        where: { id: participants[i].id },
        data: { rank, prizePoints }
      });

      await db.userWallet.update({
        where: { userId: participants[i].userId },
        data: {
          pointsBalance: { increment: prizePoints },
          pointsEarnedTotal: { increment: prizePoints }
        }
      });
    }
  }

  // 3. 과반수 일치 보너스 계산
  await calculateConsensusBonus(battleId);

  // 4. 배틀 상태 변경
  await db.battles.update({
    where: { id: battleId },
    data: { status: 'completed' }
  });
}

async function calculateConsensusBonus(battleId: string) {
  // 과반수 투표와 일치한 사용자 찾기
  const votes = await db.battleVotes.findMany({
    where: { battleId }
  });

  // 각 게시물의 좋아요/싫어요 비율 계산
  const voteStats = {};
  votes.forEach(v => {
    if (!voteStats[v.postId]) {
      voteStats[v.postId] = { like: 0, dislike: 0 };
    }
    voteStats[v.postId][v.voteType]++;
  });

  // 과반수와 일치한 투표자에게 500 포인트
  for (const vote of votes) {
    const stats = voteStats[vote.postId];
    const majority = stats.like > stats.dislike ? 'like' : 'dislike';

    if (vote.voteType === majority) {
      await db.userWallet.update({
        where: { userId: vote.userId },
        data: {
          pointsBalance: { increment: 500 },
          pointsEarnedTotal: { increment: 500 }
        }
      });
    }
  }
}
```

### 3. 포인트 출금

#### 출금 요청 플로우 (PG 대행사 이용 : 토스 페이먼츠 같은)


#### 출금 검증 (최소 금액 50,000P)
```typescript
// POST /api/wallet/withdraw
async function requestWithdrawal(userId, amount, bankInfo) {
  // 1. 최소 금액 체크 (10,000 → 50,000)
  if (amount < 50000) {
    throw new Error('최소 출금 금액은 50,000 포인트입니다');
  }

  // 2. 잔액 체크
  const wallet = await db.userWallet.findUnique({
    where: { userId }
  });

  if (wallet.pointsBalance < amount) {
    throw new Error('잔액이 부족합니다');
  }

  // 3. 계좌 정보 암호화
  const encryptedBankInfo = encrypt(bankInfo);

  // 4. 출금 요청 생성
  const request = await db.withdrawalRequests.create({
    data: {
      userId,
      amount,
      bankInfo: encryptedBankInfo,
      status: 'pending'
    }
  });

  // 5. 포인트 임시 차감 (홀드)
  await db.userWallet.update({
    where: { userId },
    data: {
      pointsBalance: { decrement: amount },
      pointsSpentTotal: { increment: amount }
    }
  });

  return request;
}
```

---

## 🗄️ 데이터베이스 설계

### 핵심 테이블 (Phase 0.5)

```sql
-- 사용자
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255), -- 이메일 가입 시
  nickname VARCHAR(50) NOT NULL,
  profile_image_url TEXT,
  provider VARCHAR(20), -- 'kakao' | 'google' | 'naver' | 'email'
  provider_id VARCHAR(255), -- 소셜 로그인 ID
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
); (핸드폰 번호도 추가 할것. 그리고 유저 인증 boolean 하나 만들어서 사용자가 올린 게시물이 본인 게시물인지 확인되면 유저 인증 완료 기능 phase 1에서 진행)


-- 포인트 지갑
CREATE TABLE user_wallets (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  points_balance DECIMAL(10,2) DEFAULT 30000, -- 첫 가입 시 30,000
  points_earned_total DECIMAL(10,2) DEFAULT 30000,
  points_spent_total DECIMAL(10,2) DEFAULT 0,
  cash_withdrawn_total DECIMAL(10,2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 배틀
CREATE TABLE battles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  theme VARCHAR(255),
  description TEXT,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL, -- 참가 마감
  voting_end_date TIMESTAMP NOT NULL, -- 투표 마감
  status VARCHAR(20) DEFAULT 'upcoming', -- upcoming | active | voting | completed
  created_at TIMESTAMP DEFAULT NOW()
);

-- 배틀 참가자 (무제한 참가)
CREATE TABLE battle_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  battle_id UUID REFERENCES battles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  video_url TEXT NOT NULL, -- S3 URL
  thumbnail_url TEXT NOT NULL,
  title VARCHAR(255),
  description TEXT,
  votes_count INT DEFAULT 0,
  rank INT, -- 배틀 종료 후 계산
  prize_points DECIMAL(10,2) DEFAULT 0,
  entry_fee DECIMAL(10,2) DEFAULT 5000, -- 참가 비용 기록
  created_at TIMESTAMP DEFAULT NOW()
  -- UNIQUE 제약 제거: 무제한 참가 가능
);

-- 인덱스 추가 (성능 최적화)
CREATE INDEX idx_battle_participants_user ON battle_participants(user_id);
CREATE INDEX idx_battle_participants_battle ON battle_participants(battle_id);

-- 배틀 투표
CREATE TABLE battle_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  battle_id UUID REFERENCES battles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES battle_participants(id),
  user_id UUID REFERENCES users(id),
  vote_type VARCHAR(10) NOT NULL, -- 'like' | 'dislike'
  voted_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(battle_id, user_id) -- 1인 1표
);

-- 포인트 거래 내역
CREATE TABLE point_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL, -- + 적립, - 사용
  type VARCHAR(50) NOT NULL, -- 'signup' | 'battle_entry_fee' | 'battle_prize' | 'vote_bonus' | 'withdraw'
  description TEXT,
  battle_id UUID REFERENCES battles(id), -- 배틀 관련 거래 시
  created_at TIMESTAMP DEFAULT NOW()
);

-- 출금 요청
CREATE TABLE withdrawal_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL,
  bank_name VARCHAR(50) NOT NULL,
  account_number VARCHAR(100) NOT NULL, -- 암호화 저장
  account_holder VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- pending | processing | completed | rejected
  requested_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP,
  rejection_reason TEXT
);
```

### 인덱스 최적화
```sql
CREATE INDEX idx_battles_status ON battles(status);
CREATE INDEX idx_battles_voting_end ON battles(voting_end_date);
CREATE INDEX idx_battle_participants_battle ON battle_participants(battle_id);
CREATE INDEX idx_battle_votes_battle_user ON battle_votes(battle_id, user_id);
CREATE INDEX idx_point_transactions_user ON point_transactions(user_id);
CREATE INDEX idx_withdrawal_requests_status ON withdrawal_requests(status);
```

---

## 🔌 API 설계

### 인증 API

```typescript
// POST /api/auth/signup/email
interface SignupRequest {
  email: string;
  password: string;
  nickname: string;
}
interface SignupResponse {
  user: User;
  token: string; // JWT
}

// POST /api/auth/login/email
interface LoginRequest {
  email: string;
  password: string;
}
interface LoginResponse {
  user: User;
  token: string;
}

// POST /api/auth/social/:provider (kakao | google | naver)
interface SocialAuthRequest {
  accessToken: string; // 소셜 플랫폼 Access Token
}
interface SocialAuthResponse {
  user: User;
  token: string;
  isNewUser: boolean; // 첫 가입 여부
}
```

### 배틀 API

```typescript
// GET /api/battles/active
interface GetActiveBattleResponse {
  battle: Battle;
  myParticipation?: BattleParticipant; // 참가 여부
  hasVoted: boolean; // 투표 여부
}

// POST /api/battles/:id/participate (무제한 참가)
interface ParticipateRequest {
  videoUri: string; // Base64 or multipart
  title?: string;
  description?: string;
}
interface ParticipateResponse {
  participant: BattleParticipant;
  remainingBalance: number; // 참가 후 잔액
  canParticipateAgain: boolean; // 추가 참가 가능 여부 (잔액 >= 5000P)
}

// GET /api/battles/:id/participants
interface GetParticipantsResponse {
  participants: BattleParticipant[];
  totalCount: number;
}

// POST /api/battles/:id/vote
interface VoteRequest {
  postId: string;
  voteType: 'like' | 'dislike';
}
interface VoteResponse {
  success: boolean;
}

// GET /api/battles/:id/results
interface GetResultsResponse {
  battle: Battle;
  rankings: Array<{
    rank: number;
    participant: BattleParticipant;
    prizePoints: number;
  }>;
}
```

### 포인트 API

```typescript
// GET /api/wallet
interface GetWalletResponse {
  wallet: UserWallet;
  recentTransactions: PointTransaction[];
}

// POST /api/wallet/withdraw (최소 금액 변경)
interface WithdrawRequest {
  amount: number; // >= 50,000 (변경)
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}
interface WithdrawResponse {
  request: WithdrawalRequest;
  message: '출금 신청이 완료되었습니다. 7일 후 처리됩니다.';
}

// GET /api/wallet/transactions
interface GetTransactionsResponse {
  transactions: PointTransaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
```

---

## 🚀 배포 전략

### Week 2 완료 시점 배포

#### iOS (TestFlight)
```bash
# EAS 빌드
eas build --platform ios --profile preview

# TestFlight 업로드
eas submit --platform ios

# 베타 테스터 초대 (App Store Connect)
- 내부 테스터: 50명
- 외부 테스터: Phase 1에서
```

#### Android (Internal Testing)
```bash
# EAS 빌드
eas build --platform android --profile preview

# Google Play Console 업로드
eas submit --platform android

# 내부 테스트 트랙 배포
- 베타 테스터: 50명
```

### Week 3: 1차 배틀 진행

```
월요일 00:00: 배틀 시작 (관리자 배틀 생성)
월요일-금요일: 참가 영상 업로드 기간
토요일-일요일: 투표 기간
일요일 23:59: Cron Job 실행 → 순위 계산 → 포인트 지급
```

### Week 4: 정식 출시 준비

```bash
# 피드백 반영
- 버그 수정
- UI/UX 개선
- 성능 최적화

# 앱스토어 정식 출시
eas build --platform all --profile production
eas submit --platform all

# 마케팅
- 앱스토어 스크린샷 제작
- 소개 영상 제작
- SNS 홍보 시작
```

---

## 📊 성공 지표 (KPI)

### 1차 배틀 (Week 3)
- 참가자: 최소 30명 목표
- 투표율: 80% 이상
- 앱 크래시율: <1%
- 포인트 지급 정확도: 100%

### Phase 0.5 종료 (Week 4)
- 누적 가입자: 200명
- DAU: 50명
- 배틀 참가율: 40%
- 투표 참여율: 70%

---

## 🔄 Phase 1으로 전환 기준

✅ **다음 단계 진행 조건**:
1. 1차 배틀 성공적 완료
2. 200명 이상 가입
3. 크리티컬 버그 0건
4. 출금 시스템 정상 작동
5. 사용자 피드백 80% 긍정적

✅ **Phase 1에서 추가할 기능**:
1. 홈 피드 (개인화 알고리즘)
2. 히스토리 화면 오픈
3. 상점 기능
4. 팔로우/팔로잉
5. DM 시스템

---

## 🎯 체크리스트

### 개발 시작 전
- [ ] Expo 프로젝트 생성
- [ ] 백엔드 PostgreSQL 설정
- [ ] S3/R2 버킷 생성
- [ ] 소셜 로그인 앱 등록 (카카오, 구글, 네이버)
- [ ] EAS 계정 생성

### Week 1 완료 시
- [ ] 인증 시스템 작동
- [ ] 온보딩 화면 3개 슬라이드 구현
- [ ] 배틀 API 완성 (무제한 참가 지원)
- [ ] 포인트 차감 로직 테스트 (참가 비용)
- [ ] 영상 업로드 성공

### Week 2 완료 시
- [ ] 전체 UI 완성
- [ ] 참가 비용 안내 모달 구현
- [ ] 출금 최소 금액 50,000P 검증
- [ ] E2E 테스트 통과
- [ ] TestFlight 배포
- [ ] 베타 테스터 50명 초대

### Week 3 (1차 배틀)
- [ ] 배틀 생성
- [ ] 참가자 30명 달성 (무제한 참가)
- [ ] 투표 진행
- [ ] 포인트 정확히 지급

---

**Last Updated**: 2025-10-22
**Version**: 0.5.1
**Status**: 🟢 Ready to Start
**Key Changes**:
- 배틀 참가: 1인 1참가 → 무제한 참가 (영상당 5,000P)
- 출금 최소 금액: 10,000P → 50,000P
- 온보딩 화면: 플랫폼 철학 명확화 (3개 슬라이드)

**Next Milestone**: Week 1 완료 (인증 + 온보딩 + 배틀 API)
