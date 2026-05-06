# 🐾 반려동물 산책 앱

React Native Web 기반 반려동물 산책 관리 애플리케이션

## ✨ 주요 기능

- 🗺️ **실시간 GPS 산책 추적** - Google Maps API 통합
- 📊 **운동량 기록** - 거리, 시간, 속도, 칼로리 계산
- 👥 **커뮤니티** - 반려동물 모임 및 게시판
- 📝 **산책 기록** - 일별 산책 통계 및 AI 분석
- 🎨 **반응형 디자인** - 모바일/데스크톱 지원

## 🚀 시작하기

### 1. 의존성 설치

```bash
pnpm install
```

### 2. 환경 변수 설정 (필수)

**Google Maps API 키 설정** (산책 GPS 추적 기능):

```bash
# .env.example을 복사하여 .env 파일 생성
cp .env.example .env

# .env 파일을 열고 API 키 입력
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
VITE_API_BASE_URL=https://api.example.com  # 백엔드 API 서버 URL
```

> 📖 자세한 설정 방법:
> - Google Maps: [GOOGLE_MAPS_SETUP.md](./GOOGLE_MAPS_SETUP.md)
> - 산책 API: [WALK_API_GUIDE.md](./WALK_API_GUIDE.md)
> - 게시물 API: [API_INTEGRATION.md](./API_INTEGRATION.md)

### 3. 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 자동으로 열립니다.

## 📁 프로젝트 구조

```
src/
├── app/
│   ├── App.tsx              # 메인 앱 컴포넌트
│   └── components/
│       └── ui/              # shadcn/ui 컴포넌트
├── components/
│   ├── common/              # 공통 재사용 컴포넌트
│   │   ├── Header.tsx       # 헤더
│   │   ├── StatCard.tsx     # 통계 카드
│   │   ├── Button.tsx       # 버튼
│   │   ├── Card.tsx         # 카드
│   │   └── MapView.tsx      # Google Maps
│   └── figma/
│       └── ImageWithFallback.tsx
├── screens/                 # 화면 컴포넌트
│   ├── HomeScreen.tsx       # 홈
│   ├── WalkScreen.tsx       # 산책 추적
│   ├── WalkResultScreen.tsx # 산책 결과
│   ├── WalkHistoryScreen.tsx # 산책 기록
│   ├── BoardScreen.tsx      # 게시판
│   ├── PostDetailScreen.tsx # 게시글 상세
│   ├── GroupsScreen.tsx     # 모임 목록
│   ├── CreateGroupScreen.tsx # 모임 생성
│   ├── CreatePostScreen.tsx # 게시글 작성
│   ├── SettingsScreen.tsx   # 설정
│   └── AIScreen.tsx         # AI 기능
├── services/
│   └── api/                 # API 서비스 레이어
│       ├── config.ts        # API 설정
│       ├── postApi.ts       # 게시물 API
│       ├── commentApi.ts    # 댓글 API
│       ├── walkApi.ts       # 산책 기록 API
│       └── index.ts         # 통합 export
├── types/                   # TypeScript 타입 정의
│   ├── post.ts              # 게시물/댓글 타입
│   └── walk.ts              # 산책 기록 타입
├── styles/
│   ├── colors.ts            # 색상 시스템
│   ├── spacing.ts           # Spacing 시스템
│   ├── common.ts            # 공통 스타일
│   ├── components/          # 컴포넌트별 스타일
│   └── screens/             # 스크린별 스타일
├── data/
│   └── mockData.ts          # 목업 데이터
└── routes.tsx               # 라우팅 설정
```

## 🎨 디자인 시스템

### 색상

```typescript
import { colors } from "./styles/colors";

// Primary
colors.primary        // #FF6B6B
colors.primaryLight   // #FFF4F4

// Accent
colors.accent         // #FF9500
colors.accentYellow   // #FFD700

// Text
colors.textPrimary    // #333
colors.textSecondary  // #666
colors.textTertiary   // #999
```

### Spacing

```typescript
import { spacing } from "./styles/spacing";

spacing.xs   // 4px
spacing.sm   // 8px
spacing.md   // 12px
spacing.lg   // 16px
spacing.xl   // 24px
spacing.xxl  // 32px
```

### 공통 컴포넌트

```typescript
import { Header, StatCard, Button, Card } from "./components/common";

// Header
<Header title="산책" onBack={() => navigate(-1)} variant="dark" />

// StatCard
<StatCard label="거리" value="2.5 km" />

// Button
<Button title="시작" onPress={handleStart} variant="primary" />

// Card
<Card title="모임" image={url} onPress={handlePress} />
```

## 🗺️ Google Maps 및 산책 기록 API

### Google Maps (프론트엔드)
- ✅ 실시간 GPS 위치 추적
- ✅ 이동 경로 시각화
- ✅ Haversine 공식 기반 거리 계산
- ✅ 속도 및 칼로리 계산

### 산책 기록 API (백엔드)
- ✅ 산책 데이터 저장 (시간, 거리, 경로, 칼로리)
- ✅ 월별 산책 기록 조회
- ✅ 산책 통계 (총 거리, 평균 속도 등)
- ✅ Mock 모드 지원 (API 서버 없이도 테스트 가능)

### 설정
- Google Maps: [GOOGLE_MAPS_SETUP.md](./GOOGLE_MAPS_SETUP.md)
- 산책 API: [WALK_API_GUIDE.md](./WALK_API_GUIDE.md)
- 게시물 API: [API_INTEGRATION.md](./API_INTEGRATION.md)

## 🛠️ 기술 스택

- **Frontend**: React 18
- **Routing**: React Router v7
- **Styling**: React Native Web + Tailwind CSS v4
- **Icons**: Lucide React
- **Maps**: Google Maps JavaScript API
- **Build Tool**: Vite
- **Package Manager**: pnpm

## 📝 주요 화면

### 홈 (HomeScreen)
- 반려동물 프로필
- 인기 모임/게시물
- 탭 기반 콘텐츠

### 산책 (WalkScreen)
- GPS 실시간 추적
- 시간/거리/속도 표시
- 일시정지/종료 기능

### 산책 기록 (WalkHistoryScreen)
- 30일 캘린더 뷰
- 일별 산책 통계
- AI 분석 코멘트

### 커뮤니티 (BoardScreen, GroupsScreen)
- 게시판 및 댓글
- 모임 생성/참여
- 지역별 필터링

## 🔧 개발 가이드

### 새 화면 추가

1. `src/screens/` 에 컴포넌트 생성
2. `src/styles/screens/` 에 스타일 파일 생성
3. `src/routes.tsx` 에 라우트 추가

### 공통 컴포넌트 생성

1. `src/components/common/` 에 컴포넌트 생성
2. `src/components/common/index.ts` 에 export 추가
3. 다른 화면에서 import하여 사용

### 스타일 가이드

- 인라인 스타일 대신 StyleSheet 사용
- 하드코딩된 색상/spacing 대신 상수 사용
- 공통 스타일은 `styles/common.ts` 활용

## 📄 라이선스

MIT

## 🙏 감사

- [React Native Web](https://necolas.github.io/react-native-web/)
- [Google Maps Platform](https://developers.google.com/maps)
- [Lucide Icons](https://lucide.dev/)
- [shadcn/ui](https://ui.shadcn.com/)
