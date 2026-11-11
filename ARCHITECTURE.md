# 프로젝트 아키텍처 가이드

## 설계 원칙

### 1. 함수형 컴포넌트 우선
모든 컴포넌트는 함수형 컴포넌트로 작성되며, React Hooks를 활용합니다.

```typescript
// ✅ Good - 함수형 컴포넌트 + Hooks
export function WalkScreen() {
  const [isWalking, setIsWalking] = useState(false);
  
  useEffect(() => {
    // 부수 효과 처리
  }, []);
  
  return <View>...</View>;
}

// ❌ Bad - 클래스 컴포넌트
class WalkScreen extends Component {
  // 사용하지 않음
}
```

### 2. 단일 책임 원칙
각 컴포넌트는 하나의 명확한 역할만 수행합니다.

```typescript
// ✅ Good - 단일 책임
export function StatCard({ label, value }) {
  return (
    <View style={styles.card}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

// ❌ Bad - 여러 책임
export function Dashboard() {
  // 통계 표시 + API 호출 + 상태 관리 + 라우팅 등
  // 너무 많은 역할을 하나의 컴포넌트에서 처리
}
```

### 3. 재사용 가능한 컴포넌트
공통 UI 요소는 `src/components/common/`에 분리하여 재사용합니다.

**재사용 컴포넌트:**
- `Header` - 페이지 헤더 (뒤로가기, 제목, 액션)
- `Button` - 버튼 (primary, outline, secondary 변형)
- `StatCard` - 통계 카드 (아이콘, 값, 레이블)
- `Card` - 콘텐츠 카드 (이미지, 제목, 설명)
- `MapView` - Google Maps 지도 (GPS 추적, 경로 표시)

### 4. 절대 경로 사용
상대 경로(`../`)가 아닌 절대 경로(`@/`)를 사용합니다.

```typescript
// ✅ Good - 절대 경로
import { colors } from "@/styles";
import { Header, Button } from "@/components/common";
import { createUserPetWalk } from "@/services";
import type { UserPetWalkCreateDTO } from "@/types/walk";

// ❌ Bad - 상대 경로
import { colors } from "../../styles/colors";
import { Header } from "../../components/common/Header";
```

### 5. index.ts로 경로 간소화
각 폴더에 `index.ts`를 두어 import 경로를 간결하게 유지합니다.

```typescript
// src/components/common/index.ts
export { Header } from "./Header";
export { Button } from "./Button";
export { StatCard } from "./StatCard";

// 사용 시
import { Header, Button, StatCard } from "@/components/common";
```

## 폴더 구조

```
app/src/
├── App.tsx                     # 메인 앱 (라우터 프로바이더)
├── constants/                  # URLS.AGW
├── components/
│   ├── common/                 # 재사용 가능한 공통 컴포넌트
│   │   ├── index.ts           # 통합 export
│   │   ├── Header.tsx
│   │   ├── Button.tsx
│   │   ├── StatCard.tsx
│   │   ├── Card.tsx
│   │   └── MapView.tsx
│   ├── figma/                  # Figma 자동 생성 컴포넌트
│   ├── ui/                     # shadcn/ui 라이브러리
│   ├── Root.tsx               # 레이아웃 루트
│   └── BottomNavigation.tsx   # 하단 네비게이션
├── screens/                    # 화면 컴포넌트 (각자 단일 책임)
│   ├── HomeScreen.tsx         # 홈 화면
│   ├── WalkScreen.tsx         # 산책 추적
│   ├── WalkResultScreen.tsx   # 산책 결과
│   ├── WalkHistoryScreen.tsx  # 산책 기록
│   ├── BoardScreen.tsx        # 게시판
│   ├── PostDetailScreen.tsx   # 게시글 상세
│   ├── CreatePostScreen.tsx   # 게시글 작성
│   ├── GroupsScreen.tsx       # 모임 목록
│   ├── CreateGroupScreen.tsx  # 모임 생성
│   ├── SettingsScreen.tsx     # 설정
│   └── AIScreen.tsx           # AI 기능
├── services/
│   ├── api/
│   │   └── client.ts          # axios (baseURL = constants.URLS.AGW)
│   ├── postServices.ts        # 게시물 API
│   ├── commentServices.ts     # 댓글 API
│   ├── walkServices.ts        # 산책 기록 API
│   └── index.ts               # 통합 export
├── types/                      # TypeScript 타입 정의
│   ├── index.ts               # 통합 export
│   ├── post.ts                # 게시물/댓글 타입
│   └── walk.ts                # 산책 기록 타입
├── styles/                     # 스타일 시스템 (SCSS, service-backoffice-web 구조와 동일)
│   ├── index.scss             # SCSS 진입점 (모든 스타일 @use)
│   ├── index.css              # Tailwind 진입점 (shadcn ui 컴포넌트용)
│   ├── Common.scss            # 전역 기본 스타일 + 유틸리티 클래스
│   ├── classNames.ts          # classStyle() / classNames() 헬퍼
│   ├── colors.ts              # JS 에서 필요한 색상 값 (아이콘 color 등)
│   ├── index.ts               # 통합 export
│   ├── abstracts/
│   │   ├── _index.scss        # 변수 + mixin forward
│   │   ├── _variables.scss    # 디자인 토큰 (색상, 간격, 폰트, 그림자 ...)
│   │   └── mixins/            # 공통 mixin (flex, header, forms, cards, modal ...)
│   ├── components/            # 컴포넌트별 스타일
│   │   ├── common/HeaderStyle.scss
│   │   ├── ButtonStyle.scss
│   │   └── ...
│   └── screens/               # 화면별 스타일
│       ├── HomeScreenStyle.scss
│       ├── WalkScreenStyle.scss
│       └── ...
└── routes.tsx                 # 라우팅 설정

tsconfig.json                  # TypeScript 설정 (절대 경로)
app/vite.config.ts            # Vite 설정 (alias)
```

## Import 경로 가이드

### Path Aliases (tsconfig.json)

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/screens/*": ["./src/screens/*"],
      "@/styles/*": ["./src/styles/*"],
      "@/services/*": ["./src/services/*"],
      "@/types/*": ["./src/types/*"],
    }
  }
}
```

### 사용 예시

```typescript
// 화면 컴포넌트
import { useState, useEffect } from "react";
import { View, Text } from "react-native";
import { Header, StatCard } from "@/components/common";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";
import { createUserPetWalk } from "@/services";
import type { UserPetWalkCreateDTO } from "@/types/walk";

export function WalkScreen() {
  useEffect(() => {
    // 산책 목록 API 연동 시 로드
  }, []);

  return (
    <View style={classStyle("walk-screen__container")}>
      <Header title="산책" />
      <StatCard label="거리" value="2.5 km" />
    </View>
  );
}
```

## 스타일 분리

### 원칙
- **모든 스타일은 `styles/` 아래 SCSS 파일로 분리** (컴포넌트 파일에 스타일 정의 금지)
- 인라인 스타일(`style={{ ... }}`)은 런타임에 계산되는 값(진행률 width 등)에만 사용
- 색상/간격/폰트 등은 `abstracts/_variables.scss` 변수 사용, 하드코딩 금지
- 두 곳 이상에서 반복되는 선언 묶음은 `abstracts/mixins/` 에 mixin 으로 만들고 `@include` 로 공유
- 클래스명: `화면/컴포넌트(kebab-case)__요소` (예: `walk-screen__container`)

### react-native-web 에서 클래스 적용 방법
- RN 컴포넌트(View, Text, TouchableOpacity, TextInput, Image ...): `style={classStyle("클래스", 조건 && "클래스")}`
  - react-native-web 의 `$$css` 스타일 객체로 변환되어 DOM className 으로 출력된다
  - 동적 값과 함께 쓸 때: `style={[classStyle("a"), { width: percent + "%" }]}`
- DOM 요소(div, img, select) 및 DOM 을 렌더링하는 컴포넌트(lucide 아이콘, ImageWithFallback): `className="클래스"` 또는 `className={classNames(...)}`
- react-native-web 의 View 는 기본값이 `display: flex; flex-direction: column` 이므로 SCSS 에 다시 쓸 필요 없다
- 여러 클래스를 함께 적용할 때 우선순위는 배열 순서가 아니라 SCSS 선언 순서로 정해진다 (modifier 클래스는 기본 클래스 뒤에 선언)

### 구조

```tsx
// src/screens/WalkScreen.tsx (컴포넌트)
import { classStyle } from "@/styles/classNames";

export function WalkScreen() {
  return <View style={classStyle("walk-screen__container")}>...</View>;
}
```

```scss
// src/styles/screens/WalkScreenStyle.scss (스타일)
@use "../abstracts" as *;

.walk-screen {
  &__container {
    @include screen-container($color-background);
  }

  &__header {
    @include flex-row-between;
    padding: $spacing-lg;
  }
}
```

새 SCSS 파일은 `styles/index.scss` 에 `@use` 로 등록한다 (공통 컴포넌트 -> 컴포넌트 -> 스크린 순서, 뒤에 등록된 파일이 우선).

## API 서비스 레이어

### 구조
- 베이스 URL: `constants/index.ts` → `URLS.AGW` (`VITE_API_BASE_URL`)
- REST 경로: 각 `*Services.ts` 파일 안에 문자열로 직접 기술 (service-backoffice-web 과 동일)
- HTTP: `services/api/client.ts` (axios)
- 도메인별 함수: `*Services.ts` — `export const x = () => client.get(...)` (axios Promise 그대로 반환, 백오피스와 동일)

```typescript
// app/src/services/walkServices.ts
import client from "./api/client";
import type { UserPetWalkCreateDTO, UserPetWalkDTO } from "@/types/walk";

export const createUserPetWalk = (body: UserPetWalkCreateDTO) =>
  client.post<UserPetWalkDTO>("/api/user-pet-walks", body);
```

### 사용
```typescript
import { createUserPetWalk } from "@/services";

const res = await createUserPetWalk(payload);
// res.data
```

## 컴포넌트 설계 체크리스트

새 컴포넌트를 만들 때 확인할 사항:

- [ ] 함수형 컴포넌트로 작성했는가?
- [ ] 하나의 명확한 역할만 수행하는가?
- [ ] 재사용 가능한 부분은 분리했는가?
- [ ] useState, useEffect 등 Hooks를 적절히 사용했는가?
- [ ] 인라인 스타일이 아닌 SCSS 클래스를 사용했는가?
- [ ] 스타일은 `styles/` 아래 `*Style.scss` 파일로 분리하고 `index.scss` 에 등록했는가?
- [ ] 반복되는 스타일은 mixin 으로 공유했는가?
- [ ] 절대 경로 (`@/`)를 사용했는가?
- [ ] 하드코딩된 색상/spacing 대신 상수를 사용했는가?
- [ ] PropTypes 또는 TypeScript 타입을 정의했는가?

## 명명 규칙

### 파일명
- 컴포넌트: `PascalCase.tsx` (예: `WalkScreen.tsx`)
- 스타일: `PascalCaseStyle.scss` (예: `WalkScreenStyle.scss`)
- API 서비스: `camelCaseServices.ts` (예: `walkServices.ts`)
- 타입: `camelCase.ts` (예: `post.ts`, `walk.ts`)

### 변수/함수명
- 컴포넌트: `PascalCase` (예: `WalkScreen`)
- 함수: `camelCase` (예: `handleStartWalk`)
- 상수: `UPPER_SNAKE_CASE` (예: `API_BASE_URL`)
- 이벤트 핸들러: `handle-` 접두사 (예: `handleClick`)

### 타입명
- Interface: `PascalCase` (예: `PostDTO`, `UserPetWalkDTO`)
- Type: `PascalCase` (예: `CreateWalkData`)

## 베스트 프랙티스

### 1. 이벤트 핸들러는 명명된 함수로
```typescript
// ✅ Good
const handleStartWalk = () => {
  setIsWalking(true);
};

<Button onPress={handleStartWalk} />

// ❌ Bad - 인라인 함수
<Button onPress={() => setIsWalking(true)} />
```

### 2. 조건부 렌더링은 명확하게
```typescript
// ✅ Good
{isLoading ? (
  <Text>로딩 중...</Text>
) : posts.length > 0 ? (
  posts.map(post => <PostCard key={post.id} post={post} />)
) : (
  <Text>게시글이 없습니다</Text>
)}

// ❌ Bad - 복잡한 조건
{isLoading && <Text>로딩 중...</Text>}
{!isLoading && posts.length > 0 && posts.map(...)}
{!isLoading && posts.length === 0 && <Text>게시글이 없습니다</Text>}
```

### 3. API 호출은 별도 함수로
```typescript
// ✅ Good
const loadPosts = async () => {
  try {
    setLoading(true);
    const data = await getPosts();
    setPosts(data.posts);
  } catch (error) {
    console.error("Failed to load posts:", error);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  loadPosts();
}, []);

// ❌ Bad - useEffect 안에 로직 직접 작성
useEffect(() => {
  (async () => {
    // 복잡한 로직...
  })();
}, []);
```

### 4. 타입 정의는 명확하게
```typescript
// ✅ Good
interface WalkScreenProps {
  initialDistance?: number;
  onComplete: (data: UserPetWalkDTO) => void;
}

export function WalkScreen({ initialDistance = 0, onComplete }: WalkScreenProps) {
  // ...
}

// ❌ Bad - any 타입 사용
export function WalkScreen(props: any) {
  // ...
}
```

## 유지보수 가이드

### 파일 이동 시
절대 경로를 사용하므로 파일 위치가 바뀌어도 import 경로 수정 불필요

### 컴포넌트 추가 시
1. 적절한 폴더에 컴포넌트 생성
2. 스타일 파일 생성 (`*Style.scss`) 후 `styles/index.scss` 에 등록
3. 재사용 가능하면 `components/common/`에 배치
4. `index.ts`에 export 추가

### API 추가 시
1. `types/`에 타입 정의 (백엔드 DTO 필드명·타입 맞춤)
2. `services/`에 `*Services.ts` 작성 (`client.get/post/...` 에 경로 문자열 직접 지정)
3. `services/index.ts`에 export 추가

### 스타일 수정 시
- 컴포넌트 파일이 아닌 `*Style.scss` 파일 수정
- 하드코딩 금지, `_variables.scss` 변수와 mixin 사용 (JS 에서 색상이 필요하면 `colors.ts`, 두 파일 값은 동일하게 유지)
