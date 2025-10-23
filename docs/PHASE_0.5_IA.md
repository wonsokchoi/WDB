# Phase 0.5 Information Architecture

> 📱 **React Native 모바일 앱 IA**
> 🎯 **범위**: Weekly Dance Battle MVP (최소 기능)
> 🚀 **목표**: 2주 내 배포 가능한 핵심 화면 구조

---

## 📋 목차

1. [앱 구조 개요](#-앱-구조-개요)
2. [내비게이션 구조](#-내비게이션-구조)
3. [화면별 상세 설계](#-화면별-상세-설계)
4. [컴포넌트 인벤토리](#-컴포넌트-인벤토리)
5. [사용자 플로우](#-사용자-플로우)
6. [데이터 플로우](#-데이터-플로우)

---

## 🏗️ 앱 구조 개요

### 네비게이션 스택

```
App
├─ AuthStack (비로그인 상태)
│  ├─ OnboardingScreen (온보딩 - 3개 슬라이드)
│  └─ LoginScreen (로그인/회원가입)
│
└─ MainStack (로그인 상태)
   ├─ BottomTabs
   │  ├─ BattleTab (주간 배틀) ⭐ 핵심
   │  ├─ SearchTab (검색)
   │  ├─ UploadTab (게시글 추가)
   │  ├─ ShopTab (상점 - 빈 화면)
   │  └─ ProfileTab (프로필)
   │
   └─ Modal Screens
      ├─ VideoPlayerScreen (영상 상세)
      ├─ WalletScreen (포인트 지갑)
      ├─ WithdrawScreen (출금 신청)
      └─ HistoryScreen (배틀 히스토리) - 1차 배틀 후
```

### 화면 우선순위

| 화면 | 우선순위 | 상태 | 설명 |
|------|---------|------|------|
| OnboardingScreen | 🔴 P0 | Week 1 | 3개 슬라이드 온보딩 |
| LoginScreen | 🔴 P0 | Week 1 | 소셜 + 이메일 로그인 |
| BattleScreen | 🔴 P0 | Week 1-2 | 투표 릴스 피드 (무제한 참가) |
| UploadScreen | 🔴 P0 | Week 2 | 배틀 참가 (5,000P 비용) |
| ProfileScreen | 🔴 P0 | Week 2 | 포인트 잔액 + 내역 |
| WalletScreen | 🔴 P0 | Week 2 | 출금 신청 (최소 50,000P) |
| SearchScreen | 🟡 P1 | Week 2 | 간단한 검색 |
| HistoryScreen | 🟢 P2 | Week 3+ | 1차 배틀 후 오픈 |
| ShopScreen | 🟢 P3 | Phase 1 | 빈 화면 (추후 업데이트) |

---

## 🧭 내비게이션 구조

### Bottom Tabs (메인 화면)

```typescript
// React Navigation Bottom Tabs
<Tab.Navigator>
  <Tab.Screen
    name="Battle"
    component={BattleScreen}
    options={{
      tabBarIcon: 'trophy',
      tabBarLabel: '배틀'
    }}
  />

  <Tab.Screen
    name="Search"
    component={SearchScreen}
    options={{
      tabBarIcon: 'search',
      tabBarLabel: '검색'
    }}
  />

  <Tab.Screen
    name="Upload"
    component={UploadScreen}
    options={{
      tabBarIcon: 'plus-circle',
      tabBarLabel: '업로드'
    }}
  />

  <Tab.Screen
    name="Shop"
    component={ShopScreen}
    options={{
      tabBarIcon: 'shopping-bag',
      tabBarLabel: '상점',
      tabBarBadge: 'Soon' // Phase 1 예정
    }}
  />

  <Tab.Screen
    name="Profile"
    component={ProfileScreen}
    options={{
      tabBarIcon: 'user',
      tabBarLabel: '프로필'
    }}
  />
</Tab.Navigator>
```

### Modal Screens (전체 화면)

```typescript
// Stack Navigator (Modal)
<Stack.Navigator mode="modal">
  <Stack.Screen name="VideoPlayer" component={VideoPlayerScreen} />
  <Stack.Screen name="Wallet" component={WalletScreen} />
  <Stack.Screen name="Withdraw" component={WithdrawScreen} />
  <Stack.Screen name="History" component={HistoryScreen} />
</Stack.Navigator>
```

---

## 📱 화면별 상세 설계

### 0. OnboardingScreen (온보딩 - 3개 슬라이드)

#### Layout (Slide 1: 실력으로 증명하라)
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

#### Layout (Slide 2: 무제한 도전)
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

#### Layout (Slide 3: 실질적 보상)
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

#### 기능
- 플랫폼 철학 전달 (3개 슬라이드)
- 스와이프 또는 버튼 네비게이션
- "건너뛰기" 옵션 제공
- 마지막 슬라이드에서 LoginScreen으로 이동

---

### 1. LoginScreen (로그인/회원가입)

#### Layout
```
┌────────────────────────────────┐
│                                │
│       [WDB 로고]               │
│                                │
│   주간 댄스 배틀에 참여하고     │
│   포인트를 획득하세요!          │
│                                │
│  ┌──────────────────────────┐  │
│  │  [카카오로 시작하기]      │  │
│  └──────────────────────────┘  │
│                                │
│  ┌──────────────────────────┐  │
│  │  [구글로 시작하기]        │  │
│  └──────────────────────────┘  │
│                                │
│  ┌──────────────────────────┐  │
│  │  [네이버로 시작하기]      │  │
│  └──────────────────────────┘  │
│                                │
│  ────────  또는  ────────      │
│                                │
│  ┌──────────────────────────┐  │
│  │  [이메일로 시작하기]      │  │
│  └──────────────────────────┘  │
│                                │
│    이미 계정이 있으신가요?      │
│         [로그인]               │
└────────────────────────────────┘
```

#### 기능
- 소셜 로그인: 카카오, 구글, 네이버 OAuth
- 이메일 회원가입: 이메일 + 비밀번호 + 닉네임
- 자동 로그인: JWT 토큰 저장 (SecureStore)
- 첫 가입 시: 30,000 포인트 자동 지급 안내 토스트

#### 상태 관리
```typescript
interface AuthState {
  isLoading: boolean;
  user: User | null;
  token: string | null;
  error: string | null;
}
```

---

### 2. BattleScreen (주간 배틀) ⭐ 핵심

#### Layout (투표 화면)
```
┌────────────────────────────────┐
│  < 배틀      Week 1 Popping  🔥 │ ← Header
├────────────────────────────────┤
│                                │
│                                │
│         [영상 재생]            │ ← 세로 풀스크린
│                                │
│                                │
│                                │
│  👤 @username                  │ ← 좌하단
│  🎵 음악 정보                  │
│  💬 설명 더보기...             │
│                                │
│                          [❤️]  │ ← 우측 스택
│                          [💬]  │   (투표 후 표시)
│                          [🔗]  │
│                                │
│  ┌────────┐      ┌──────────┐ │ ← 하단 투표 버튼
│  │   👎   │      │    👍    │ │
│  │  Pass  │      │   Like   │ │
│  └────────┘      └──────────┘ │
│                                │
│  [투표 예정] | [투표 완료]     │ ← 탭 전환
└────────────────────────────────┘
```

#### 탭 구성
```typescript
interface BattleScreenState {
  activeTab: 'pending' | 'voted';
}

// 투표 예정 탭
- 아직 투표하지 않은 영상만 표시
- 좋아요/댓글 수 숨김
- 좌우 스와이프 투표 활성화

// 투표 완료 탭
- 내가 투표한 영상만 표시
- 좋아요/댓글 수 공개
- 투표한 방향 표시 (👍 또는 👎 아이콘)
```

#### 투표 UI 동작
```typescript
// 제스처 핸들링
<GestureDetector gesture={swipeGesture}>
  <VideoCard
    video={currentVideo}
    showReactions={hasVoted}
    onSwipeLeft={() => vote('dislike')}
    onSwipeRight={() => vote('like')}
  />
</GestureDetector>

// 투표 후 동작
function vote(type: 'like' | 'dislike') {
  // 1. API 호출
  await api.vote(battleId, videoId, type);

  // 2. 낙관적 업데이트
  setHasVoted(true);

  // 3. 다음 영상으로 자동 이동
  nextVideo();

  // 4. 토스트 표시
  showToast('투표 완료!');
}
```

#### Header Actions
```
< 뒤로가기
Week 1 Popping (배틀 제목)
🔥 순위 보기 (배틀 종료 후 활성화)
```

---

### 3. UploadScreen (게시글 추가)

#### Layout
```
┌────────────────────────────────┐
│  < 취소          업로드    완료 │ ← Header
├────────────────────────────────┤
│                                │
│  ┌──────────────────────────┐  │
│  │                          │  │
│  │    [영상 미리보기]        │  │
│  │                          │  │
│  │    (15-60초)             │  │
│  └──────────────────────────┘  │
│                                │
│  ┌──────────────────────────┐  │
│  │ 📹 촬영하기               │  │
│  └──────────────────────────┘  │
│                                │
│  ┌──────────────────────────┐  │
│  │ 📂 갤러리에서 선택        │  │
│  └──────────────────────────┘  │
│                                │
│  ─────────────────────────────  │
│                                │
│  제목 (선택)                    │
│  ┌──────────────────────────┐  │
│  │                          │  │
│  └──────────────────────────┘  │
│                                │
│  설명 (선택)                    │
│  ┌──────────────────────────┐  │
│  │                          │  │
│  │                          │  │
│  └──────────────────────────┘  │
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
│  ☑️ Week 1 Popping 배틀에 참가 │
│                                │
│  [취소하기]  [5,000P 내고 참가]│
└────────────────────────────────┘
```

#### 업로드 플로우 (무제한 참가)
```typescript
// Step 1: 영상 선택
const pickVideo = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
    allowsEditing: true,
    quality: 1,
    videoMaxDuration: 60 // 최대 60초
  });

  if (!result.cancelled) {
    setVideo(result.uri);
  }
};

// Step 2: 잔액 확인
const checkBalance = async () => {
  const wallet = await api.getWallet();

  if (wallet.pointsBalance < 5000) {
    showAlert('포인트 부족', '배틀 참가를 위해서는 최소 5,000P가 필요합니다.');
    return false;
  }

  // 참가 비용 안내 모달 표시
  showEntryFeeModal({
    entryFee: 5000,
    currentBalance: wallet.pointsBalance,
    remainingBalance: wallet.pointsBalance - 5000
  });

  return true;
};

// Step 3: 썸네일 생성
const generateThumbnail = async (videoUri) => {
  const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
    time: 0 // 첫 프레임
  });
  setThumbnail(uri);
};

// Step 4: 업로드
const uploadVideo = async () => {
  setUploading(true);

  // 1. S3/R2에 영상 업로드
  const videoUrl = await uploadToStorage(video);

  // 2. 백엔드에 배틀 참가 요청 (5,000P 차감)
  const response = await api.participateBattle({
    battleId: currentBattle.id,
    videoUrl,
    thumbnailUrl: thumbnail,
    title,
    description
  });

  // 3. 5,000P 차감 안내
  showToast(`참가 완료! 5,000P 차감 (잔액: ${response.remainingBalance}P)`);

  // 4. 추가 참가 가능 여부 표시
  if (response.canParticipateAgain) {
    showToast('추가 참가가 가능합니다! 🎬');
  }

  // 5. 배틀 화면으로 이동
  navigation.navigate('Battle');
};
```

#### 검증
- 영상 길이: 15-60초
- 파일 크기: 최대 100MB
- **잔액 확인**: 최소 5,000P 필요
- **무제한 참가**: 같은 배틀에 여러 영상 참가 가능

---

### 4. ProfileScreen (프로필)

#### Layout
```
┌────────────────────────────────┐
│  프로필                    ⚙️   │ ← Header
├────────────────────────────────┤
│                                │
│     👤 [프로필 이미지]          │
│                                │
│         @username              │
│         닉네임                  │
│                                │
│  ┌────────────────────────────┐│
│  │  💰 보유 포인트              ││
│  │                             ││
│  │     125,000 P              ││
│  │                             ││
│  │  [충전하기]  [출금하기]      ││
│  └────────────────────────────┘│
│                                │
│  최근 활동                      │
│  ┌────────────────────────────┐│
│  │ 🏆 Week 1 배틀 참가        ││
│  │    -5,000 P                ││
│  │    2시간 전                 ││
│  ├────────────────────────────┤│
│  │ 🎁 첫 가입 보너스          ││
│  │    +30,000 P               ││
│  │    1일 전                   ││
│  └────────────────────────────┘│
│                                │
│  내 배틀 참가 내역              │
│  ┌────────────────────────────┐│
│  │ Week 1 Popping             ││
│  │ 순위: 투표 진행 중...       ││
│  └────────────────────────────┘│
└────────────────────────────────┘
```

#### 기능
- 포인트 잔액 조회
- 최근 거래 내역 (5개)
- 출금하기 버튼 → WalletScreen
- 설정 버튼 → SettingsScreen

---

### 5. WalletScreen (포인트 지갑)

#### Layout
```
┌────────────────────────────────┐
│  < 포인트 지갑                  │ ← Header
├────────────────────────────────┤
│                                │
│  현재 잔액                      │
│  ┌────────────────────────────┐│
│  │                             ││
│  │     125,000 P              ││
│  │                             ││
│  └────────────────────────────┘│
│                                │
│  ┌──────────────────────────┐  │
│  │     [출금 신청하기]       │  │
│  └──────────────────────────┘  │
│                                │
│  거래 내역                      │
│  ┌────────────────────────────┐│
│  │ + 5,000 P                  ││
│  │   배틀 참가 보상            ││
│  │   2025.10.21 14:30         ││
│  ├────────────────────────────┤│
│  │ + 500 P                    ││
│  │   투표 보너스 (과반수 일치) ││
│  │   2025.10.20 18:00         ││
│  ├────────────────────────────┤│
│  │ + 30,000 P                 ││
│  │   첫 가입 보너스            ││
│  │   2025.10.19 10:15         ││
│  └────────────────────────────┘│
│                                │
│  [더 보기]                      │
└────────────────────────────────┘
```

---

### 6. WithdrawScreen (출금 신청) 💰 최소 금액 변경

#### Layout
```
┌────────────────────────────────┐
│  < 출금 신청                    │ ← Header
├────────────────────────────────┤
│                                │
│  출금 가능 금액                 │
│  125,000 P                     │
│                                │
│  출금 금액 (최소 50,000 P)      │
│  ┌────────────────────────────┐│
│  │  50,000               [전액]││
│  └────────────────────────────┘│
│                                │
│  은행명                         │
│  ┌────────────────────────────┐│
│  │  [선택하기]                 ││
│  └────────────────────────────┘│
│                                │
│  계좌번호                       │
│  ┌────────────────────────────┐│
│  │                             ││
│  └────────────────────────────┘│
│                                │
│  예금주                         │
│  ┌────────────────────────────┐│
│  │                             ││
│  └────────────────────────────┘│
│                                │
│  ⚠️ 출금 안내                   │
│  • 최소 출금 금액: 50,000 P     │
│  • 처리 기간: 신청 후 7일       │
│  • 수수료: 없음                 │
│                                │
│  ┌──────────────────────────┐  │
│  │      [신청하기]          │  │
│  └──────────────────────────┘  │
└────────────────────────────────┘
```

#### 검증 (최소 금액 50,000P)
```typescript
interface WithdrawForm {
  amount: number; // >= 50,000 (변경)
  bankName: string; // required
  accountNumber: string; // required
  accountHolder: string; // required
}

const validateWithdraw = (form: WithdrawForm) => {
  if (form.amount < 50000) {
    return '최소 출금 금액은 50,000 포인트입니다';
  }

  if (form.amount > wallet.pointsBalance) {
    return '잔액이 부족합니다';
  }

  if (!form.bankName || !form.accountNumber || !form.accountHolder) {
    return '모든 정보를 입력해주세요';
  }

  return null; // valid
};
```

#### 출금 불가 안내 (잔액 부족)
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

### 7. SearchScreen (검색)

#### Layout
```
┌────────────────────────────────┐
│  🔍 [검색어 입력]           ✕   │ ← Search Bar
├────────────────────────────────┤
│                                │
│  최근 검색어                    │
│  • popping      ✕              │
│  • @user123     ✕              │
│                                │
│  인기 검색어                    │
│  1. breaking                   │
│  2. hip hop                    │
│  3. week1                      │
│                                │
└────────────────────────────────┘

// 검색 결과 화면
┌────────────────────────────────┐
│  < "popping"                   │ ← Back
├────────────────────────────────┤
│  [사용자] [영상] [해시태그]     │ ← Tabs
│                                │
│  ┌────────────────────────────┐│
│  │ 👤 @dancer1                ││
│  │    팔로워 1.2K              ││
│  ├────────────────────────────┤│
│  │ 👤 @popping_king           ││
│  │    팔로워 890               ││
│  └────────────────────────────┘│
└────────────────────────────────┘
```

#### 기능 (Phase 0.5 최소)
- 사용자 검색 (@username 또는 닉네임)
- 해시태그 검색 (추후)
- 최근 검색어 (로컬 저장)

---

### 8. ShopScreen (상점) - 빈 화면

#### Layout
```
┌────────────────────────────────┐
│  상점                           │ ← Header
├────────────────────────────────┤
│                                │
│                                │
│         🏗️                     │
│                                │
│      준비 중입니다              │
│                                │
│   Phase 1에서 오픈 예정!        │
│                                │
│   • 영상 거래                   │
│   • NFT 마켓플레이스            │
│   • 프리미엄 기능               │
│                                │
│                                │
└────────────────────────────────┘
```

---

### 9. HistoryScreen (배틀 히스토리) - 1차 배틀 후

#### Layout
```
┌────────────────────────────────┐
│  < 배틀 히스토리                │ ← Header
├────────────────────────────────┤
│                                │
│  ┌────────────────────────────┐│
│  │ Week 1 - Popping Battle    ││
│  │ 종료일: 2025.10.27         ││
│  │                             ││
│  │ 🏆 우승: @winner1          ││
│  │ 🥈 2등: @second1, @second2 ││
│  │ 🥉 3등: @third1, @third2..  ││
│  │                             ││
│  │ 내 순위: 5위 (포인트 0)     ││
│  │ [결과 보기]                 ││
│  └────────────────────────────┘│
│                                │
│  (1차 배틀 종료 전 빈 화면)     │
│                                │
└────────────────────────────────┘
```

---

## 🧩 컴포넌트 인벤토리

### 공통 컴포넌트

```typescript
// 1. VideoCard (릴스 카드)
interface VideoCardProps {
  video: BattleParticipant;
  showReactions: boolean; // 투표 여부에 따라
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

// 2. PointsDisplay (포인트 표시)
interface PointsDisplayProps {
  amount: number;
  size: 'small' | 'medium' | 'large';
}

// 3. TransactionList (거래 내역)
interface TransactionListProps {
  transactions: PointTransaction[];
  onLoadMore: () => void;
}

// 4. VoteButton (투표 버튼)
interface VoteButtonProps {
  type: 'like' | 'dislike';
  onPress: () => void;
  disabled: boolean;
}

// 5. BattleCard (배틀 카드)
interface BattleCardProps {
  battle: Battle;
  onPress: () => void;
}

// 6. SocialLoginButton (소셜 로그인 버튼)
interface SocialLoginButtonProps {
  provider: 'kakao' | 'google' | 'naver';
  onPress: () => void;
}
```

### 레이아웃 컴포넌트

```typescript
// 1. BottomTabBar
// 2. Header (with back button, title, actions)
// 3. LoadingOverlay
// 4. EmptyState
// 5. ErrorBoundary
```

---

## 🔄 사용자 플로우

### 1. 첫 사용자 플로우 (온보딩 포함)

```
앱 실행
  ↓
OnboardingScreen (3개 슬라이드)
  Slide 1: 실력으로 증명하라
  Slide 2: 무제한 도전 시스템
  Slide 3: 실질적 보상 시스템
  ↓
LoginScreen
  ↓
소셜 로그인 선택 (카카오/구글/네이버)
  ↓
OAuth 인증
  ↓
백엔드: 사용자 생성 + 30,000 포인트 지급
  ↓
"환영합니다! 30,000 포인트가 지급되었습니다" 토스트
  ↓
BattleScreen (메인 화면)
```

### 2. 배틀 참가 플로우 (무제한 참가)

```
BattleScreen
  ↓
UploadTab (하단 탭)
  ↓
UploadScreen
  ↓
잔액 확인 (최소 5,000P 필요)
  ↓
영상 선택 (촬영 or 갤러리)
  ↓
제목/설명 입력 (선택)
  ↓
참가 비용 안내 모달 표시:
  - 참가 비용: 5,000P
  - 현재 잔액: XX,XXXP
  - 참가 후 잔액: XX,XXXP
  ↓
"5,000P 내고 참가" 버튼
  ↓
업로드 진행 (Progress Bar)
  ↓
백엔드: 5,000P 차감 + 참가 등록
  ↓
"참가 완료! 5,000P 차감" 토스트
  ↓
추가 참가 가능 여부 안내
  ↓
BattleScreen으로 이동
```

### 3. 투표 플로우

```
BattleScreen (투표 예정 탭)
  ↓
영상 시청
  ↓
좌 스와이프 (Pass) 또는 우 스와이프 (Like)
  ↓
API 호출: POST /api/battles/:id/vote
  ↓
낙관적 UI 업데이트
  ↓
다음 영상으로 자동 이동
  ↓
"투표 완료!" 토스트
  ↓
모든 영상 투표 완료 시:
  ↓
"투표 완료 탭"으로 전환 (자동)
```

### 4. 출금 플로우 (최소 금액 50,000P)

```
ProfileScreen
  ↓
"출금하기" 버튼
  ↓
잔액 확인 (최소 50,000P 필요)
  ↓
잔액 < 50,000P?
  Yes → "출금 불가" 모달 표시
         (부족한 금액 안내 + 배틀 참여 권장)
  No → WalletScreen
  ↓
"출금 신청하기" 버튼
  ↓
WithdrawScreen
  ↓
금액, 계좌 정보 입력
  ↓
"신청하기" 버튼
  ↓
검증 (잔액, 최소 금액 50,000P)
  ↓
API 호출: POST /api/wallet/withdraw
  ↓
"출금 신청이 완료되었습니다. 7일 후 처리됩니다" 알림
  ↓
ProfileScreen으로 이동
```

---

## 📊 데이터 플로우

### 1. 인증 플로우

```
LoginScreen
  ↓
Provider.authorize() (kakao-login SDK)
  ↓
Access Token 획득
  ↓
POST /api/auth/social/kakao
  body: { accessToken }
  ↓
Backend:
  - Kakao API로 사용자 정보 조회
  - DB 조회/생성
  - 첫 가입 시 30,000 포인트 지급
  - JWT 발급
  ↓
Response: { user, token, isNewUser }
  ↓
SecureStore.setItem('token', token)
  ↓
Zustand: setUser(user)
  ↓
React Query: invalidateQueries(['user'])
  ↓
Navigation.navigate('MainStack')
```

### 2. 배틀 데이터 플로우

```
BattleScreen (mount)
  ↓
useQuery(['battles', 'active'])
  ↓
GET /api/battles/active
  ↓
Response: {
  battle: Battle,
  myParticipation?: BattleParticipant,
  hasVoted: boolean
}
  ↓
Zustand: setBattle(battle)
  ↓
GET /api/battles/:id/participants
  ↓
Response: { participants: BattleParticipant[] }
  ↓
Zustand: setParticipants(participants)
  ↓
분기:
  - hasVoted === false → "투표 예정" 탭
  - hasVoted === true → "투표 완료" 탭
```

### 3. 투표 데이터 플로우

```
VideoCard (swipe right)
  ↓
useMutation(['vote'])
  ↓
POST /api/battles/:id/vote
  body: { postId, voteType: 'like' }
  ↓
Optimistic Update:
  - Zustand: markAsVoted(postId)
  - UI: 다음 영상으로 이동
  ↓
Backend:
  - 중복 투표 체크
  - battle_votes 테이블에 삽입
  - votesCount 증가
  ↓
Response: { success: true }
  ↓
React Query: invalidateQueries(['battles', battleId])
  ↓
Toast: "투표 완료!"
```

### 4. 포인트 데이터 플로우

```
ProfileScreen (mount)
  ↓
useQuery(['wallet'])
  ↓
GET /api/wallet
  ↓
Response: {
  wallet: UserWallet,
  recentTransactions: PointTransaction[]
}
  ↓
Zustand: setWallet(wallet)
  ↓
UI 업데이트:
  - 포인트 잔액 표시
  - 최근 거래 내역 표시
```

---

## 🎨 디자인 시스템 (간략)

### 컬러 팔레트

```typescript
const colors = {
  primary: '#FF3B30', // 빨강 (배틀 강조)
  secondary: '#007AFF', // 파랑
  success: '#34C759', // 초록 (포인트)
  warning: '#FF9500', // 주황
  danger: '#FF3B30', // 빨강

  background: '#000000', // 검정 (릴스 배경)
  surface: '#1C1C1E', // 다크 그레이
  text: '#FFFFFF', // 흰색
  textSecondary: '#8E8E93', // 연한 회색
};
```

### 타이포그래피

```typescript
const typography = {
  h1: { fontSize: 32, fontWeight: 'bold' },
  h2: { fontSize: 24, fontWeight: 'bold' },
  h3: { fontSize: 20, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400' },
  caption: { fontSize: 14, fontWeight: '400' },
  small: { fontSize: 12, fontWeight: '400' },
};
```

### 스페이싱

```typescript
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};
```

---

## ✅ Phase 0.5 체크리스트

### Week 1 완료 기준
- [ ] OnboardingScreen 구현 (3개 슬라이드)
- [ ] AuthStack 구현 (로그인/회원가입)
- [ ] 소셜 로그인 통합 (카카오, 구글, 네이버)
- [ ] BattleScreen 기본 UI (릴스 피드)
- [ ] 배틀 API 연동 (무제한 참가 지원)
- [ ] 포인트 차감 로직 테스트 (참가 비용)

### Week 2 완료 기준
- [ ] UploadScreen 구현 (영상 업로드 + 참가 비용 안내)
- [ ] 투표 시스템 구현 (좌우 스와이프)
- [ ] ProfileScreen 구현 (포인트 잔액)
- [ ] WalletScreen 구현 (출금 신청, 최소 50,000P)
- [ ] 출금 불가 모달 구현 (잔액 부족 안내)
- [ ] SearchScreen 기본 구현

### 배포 준비
- [ ] TestFlight 배포 (iOS)
- [ ] Internal Testing 배포 (Android)
- [ ] 베타 테스터 50명 초대
- [ ] 1차 배틀 준비 (관리자 배틀 생성)

---

**Last Updated**: 2025-10-22
**Version**: 0.5.1
**Status**: 🟢 Ready to Implement
**Key Changes**:
- 온보딩 화면: 플랫폼 철학 전달 (3개 슬라이드)
- 배틀 참가: 무제한 참가 시스템 (영상당 5,000P)
- 출금 최소 금액: 50,000P (기존 10,000P)
- UI 업데이트: 참가 비용 안내 모달, 출금 불가 모달

**Next Step**: React Native 프로젝트 생성 + 온보딩 구현
