# Phase 0.5 중요 변경사항

> 🔄 **업데이트**: 배틀 참가 정책 및 출금 최소 금액 변경
> 📅 **날짜**: 2025-10-21

---

## 🔥 핵심 변경사항

### 1. 배틀 참가 정책 변경 ⭐

#### Before (초안)
- 1인 1배틀 참가
- 참가 시 5,000P 보상

#### After (최종)
- **무제한 참가 가능** 🔓
- **영상당 5,000P 참가 비용** 💸
- 더 많이 도전할수록 우승 확률 UP

#### 변경 이유
- 참가 장벽 낮춤 (누구나 도전 가능)
- 실력자에게 더 많은 기회 제공
- 플랫폼 활성화 (더 많은 콘텐츠)

### 2. 출금 최소 금액 상향 💰

#### Before
- 최소 출금: 10,000P

#### After
- **최소 출금: 50,000P**

#### 변경 이유
- 소액 출금 운영 부담 감소
- 진지한 참여 유도
- 우승자 중심 보상 체계

### 3. 온보딩 철학 강화 🎯

기존 간단한 소개에서 → **플랫폼 철학 명확히 전달**

---

## 📱 온보딩 화면 상세 설계

### Slide 1: 실력으로 증명하라

```
┌────────────────────────────────┐
│                                │
│         🏆                     │
│                                │
│   실력으로 증명하라!            │
│                                │
│   • 주간 배틀에서 실력을 증명   │
│   • 참가는 누구나 가능          │
│   • 우승은 실력자에게           │
│                                │
│   공정한 투표 시스템            │
│   (반응 숨김 → 순수 판단)       │
│                                │
│         [다음]                  │
└────────────────────────────────┘
```

### Slide 2: 무제한 도전

```
┌────────────────────────────────┐
│                                │
│         🎬                     │
│                                │
│   무제한 도전 시스템            │
│                                │
│   • 원하는 만큼 영상 참가 가능  │
│   • 영상당 5,000P 참가 비용     │
│   • 더 많이 도전할수록          │
│     우승 확률 UP! 📈            │
│                                │
│   첫 가입 보너스 30,000P        │
│   → 6개 영상 참가 가능!         │
│                                │
│    [이전]        [다음]         │
└────────────────────────────────┘
```

### Slide 3: 실질적 보상

```
┌────────────────────────────────┐
│                                │
│         💰                     │
│                                │
│   실질적 보상 시스템            │
│                                │
│   🥇 1등: 100,000P             │
│   🥈 2등: 50,000P (2명)        │
│   🥉 3등: 30,000P (3명)        │
│                                │
│   💸 50,000P부터 현금 출금!    │
│                                │
│   보너스:                       │
│   • 투표 참여 + 과반수 일치     │
│     → +500P                    │
│                                │
│    [이전]    [시작하기]         │
└────────────────────────────────┘
```

---

## 🔄 업데이트된 포인트 플로우

### 첫 가입 사용자 시뮬레이션

```
Day 1: 회원가입
  잔액: 30,000P

Day 1: 배틀 참가 (6개 영상)
  차감: -30,000P (6 × 5,000P)
  잔액: 0P

Week 1 배틀 종료:
  2등 달성 (1개 영상)
  보상: +50,000P
  잔액: 50,000P

  출금 가능! ✅
```

### 적극적 참여자 시뮬레이션

```
Day 1: 회원가입
  잔액: 30,000P

Week 1: 배틀 참가 (10개 영상)
  Day 1-3: 6개 영상 (-30,000P)
  잔액: 0P

  → 출금 불가, 추가 참가 불가
  → Week 1 배틀 결과 대기

Week 1 종료:
  3등 달성 (1개 영상)
  보상: +30,000P
  잔액: 30,000P

Week 2: 배틀 참가 (6개 영상)
  차감: -30,000P
  잔액: 0P

Week 2 종료:
  1등 달성! 🏆
  보상: +100,000P
  잔액: 100,000P

  출금: -50,000P
  최종 잔액: 50,000P
```

---

## 💾 업데이트된 데이터베이스 스키마

### battle_participants 테이블 변경

```sql
-- Before: 1인 1참가 제약
CREATE TABLE battle_participants (
  -- ...
  UNIQUE(battle_id, user_id) -- ❌ 제거
);

-- After: 무제한 참가
CREATE TABLE battle_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  battle_id UUID REFERENCES battles(id),
  user_id UUID REFERENCES users(id),
  video_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  title VARCHAR(255),
  description TEXT,
  votes_count INT DEFAULT 0,
  rank INT,
  prize_points DECIMAL(10,2) DEFAULT 0,
  entry_fee DECIMAL(10,2) DEFAULT 5000, -- 참가 비용 기록
  created_at TIMESTAMP DEFAULT NOW()
  -- UNIQUE 제약 없음 → 무제한 참가
);

-- 인덱스 추가 (성능 최적화)
CREATE INDEX idx_battle_participants_user ON battle_participants(user_id);
CREATE INDEX idx_battle_participants_battle ON battle_participants(battle_id);
```

### point_transactions 타입 추가

```sql
-- 새로운 거래 타입
ALTER TYPE transaction_type ADD VALUE 'battle_entry_fee'; -- 참가 비용

-- 예시 거래 내역
INSERT INTO point_transactions (user_id, amount, type, description) VALUES
  ('user1', 30000, 'signup', '첫 가입 보너스'),
  ('user1', -5000, 'battle_entry_fee', 'Week 1 배틀 참가 #1'),
  ('user1', -5000, 'battle_entry_fee', 'Week 1 배틀 참가 #2'),
  ('user1', 50000, 'battle_prize', 'Week 1 배틀 2등 보상');
```

---

## 🔌 업데이트된 API

### POST /api/battles/:id/participate

```typescript
interface ParticipateRequest {
  videoUri: string; // Base64 or FormData
  title?: string;
  description?: string;
}

interface ParticipateResponse {
  participant: BattleParticipant;
  remainingBalance: number; // 참가 후 잔액
  canParticipateAgain: boolean; // 추가 참가 가능 여부
}

// Implementation
async function participate(battleId: string, userId: string, data: ParticipateRequest) {
  // 1. 잔액 확인
  const wallet = await db.userWallet.findUnique({ where: { userId } });

  if (wallet.pointsBalance < 5000) {
    throw new Error('포인트가 부족합니다. 최소 5,000P 필요합니다.');
  }

  // 2. 참가 비용 차감
  await db.$transaction([
    db.userWallet.update({
      where: { userId },
      data: {
        pointsBalance: { decrement: 5000 },
        pointsSpentTotal: { increment: 5000 }
      }
    }),

    db.pointTransactions.create({
      data: {
        userId,
        amount: -5000,
        type: 'battle_entry_fee',
        description: `배틀 참가 비용`,
        battleId
      }
    }),

    db.battleParticipants.create({
      data: {
        battleId,
        userId,
        videoUrl: data.videoUrl,
        thumbnailUrl: data.thumbnailUrl,
        title: data.title,
        description: data.description,
        entryFee: 5000
      }
    })
  ]);

  const updatedWallet = await db.userWallet.findUnique({ where: { userId } });

  return {
    participant,
    remainingBalance: updatedWallet.pointsBalance,
    canParticipateAgain: updatedWallet.pointsBalance >= 5000
  };
}
```

### POST /api/wallet/withdraw (출금 최소 금액 변경)

```typescript
interface WithdrawRequest {
  amount: number; // >= 50,000
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

async function requestWithdrawal(userId: string, data: WithdrawRequest) {
  // 1. 최소 금액 체크 (10,000 → 50,000)
  if (data.amount < 50000) {
    throw new Error('최소 출금 금액은 50,000 포인트입니다.');
  }

  // 2. 잔액 확인
  const wallet = await db.userWallet.findUnique({ where: { userId } });

  if (wallet.pointsBalance < data.amount) {
    throw new Error(`잔액이 부족합니다. (현재: ${wallet.pointsBalance}P)`);
  }

  // 3. 출금 요청 생성
  const request = await db.withdrawalRequests.create({
    data: {
      userId,
      amount: data.amount,
      bankName: data.bankName,
      accountNumber: encrypt(data.accountNumber),
      accountHolder: data.accountHolder,
      status: 'pending'
    }
  });

  // 4. 포인트 임시 홀드
  await db.userWallet.update({
    where: { userId },
    data: {
      pointsBalance: { decrement: data.amount }
    }
  });

  return {
    request,
    message: '출금 신청이 완료되었습니다. 7일 후 처리됩니다.',
    processingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  };
}
```

---

## 🎨 UI 업데이트

### 1. 배틀 참가 화면 (UploadScreen)

```
┌────────────────────────────────┐
│  < 취소       배틀 참가    완료 │
├────────────────────────────────┤
│                                │
│  [영상 미리보기]                │
│                                │
│  ⚠️ 참가 비용 안내              │
│  ┌────────────────────────────┐│
│  │ 참가 비용: 5,000P          ││
│  │ 현재 잔액: 25,000P         ││
│  │ 참가 후 잔액: 20,000P      ││
│  │                             ││
│  │ 💡 팁: 영상을 여러 개       ││
│  │ 올릴수록 우승 확률이 높아져요││
│  └────────────────────────────┘│
│                                │
│  제목 (선택)                    │
│  [                          ]  │
│                                │
│  ☑️ Week 1 Popping 배틀에 참가 │
│                                │
│  [취소하기]  [5,000P 내고 참가]│
└────────────────────────────────┘
```

### 2. 출금 화면 (WithdrawScreen)

```
┌────────────────────────────────┐
│  < 출금 신청                    │
├────────────────────────────────┤
│  현재 잔액                      │
│  ┌────────────────────────────┐│
│  │     85,000 P              ││
│  └────────────────────────────┘│
│                                │
│  출금 금액 (최소 50,000P)       │
│  ┌────────────────────────────┐│
│  │  50,000               [전액]││
│  └────────────────────────────┘│
│                                │
│  ⚠️ 출금 안내                   │
│  • 최소 출금: 50,000P           │
│  • 처리 기간: 신청 후 7일       │
│  • 수수료: 없음                 │
│                                │
│  은행명 [선택]                  │
│  계좌번호 [          ]          │
│  예금주 [          ]            │
│                                │
│  [신청하기]                     │
└────────────────────────────────┘
```

### 3. 프로필 화면 - 포인트 부족 안내

```
┌────────────────────────────────┐
│  💰 보유 포인트                 │
│                                │
│     35,000 P                   │
│                                │
│  [충전하기]  [출금하기]         │
│                ↓                │
│         (클릭 시)               │
│  ┌────────────────────────────┐│
│  │ ⚠️ 출금 불가                ││
│  │                             ││
│  │ 최소 출금 금액: 50,000P     ││
│  │ 현재 잔액: 35,000P          ││
│  │ 부족한 금액: 15,000P        ││
│  │                             ││
│  │ 💡 배틀에서 우승하면        ││
│  │ 출금 가능해요!              ││
│  │                             ││
│  │ [확인]                      ││
│  └────────────────────────────┘│
└────────────────────────────────┘
```

---

## ✅ 업데이트 체크리스트

### 백엔드
- [ ] battle_participants 테이블 UNIQUE 제약 제거
- [ ] entry_fee 컬럼 추가
- [ ] participate API 참가 비용 차감 로직
- [ ] withdraw API 최소 금액 50,000P 검증
- [ ] point_transactions 타입 추가

### 프론트엔드
- [ ] 온보딩 화면 3개 슬라이드 디자인
- [ ] 배틀 참가 시 잔액 확인 모달
- [ ] 참가 후 잔액 표시
- [ ] 출금 화면 최소 금액 안내
- [ ] 출금 불가 시 안내 모달

### 문서
- [x] PHASE_0.5_UPDATES.md 작성
- [ ] PHASE_0.5_ROADMAP.md 업데이트
- [ ] PHASE_0.5_IA.md 업데이트
- [ ] API 문서 업데이트

---

**Last Updated**: 2025-10-21
**Status**: 🟢 변경사항 확정
**Next Action**: 기존 문서 업데이트 + 개발 시작
