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
├── styles/                     # 스타일 시스템
│   ├── index.ts               # 통합 export
│   ├── colors.ts              # 색상 상수
│   ├── spacing.ts             # Spacing/BorderRadius 상수
│   ├── common.ts              # 공통 스타일
│   ├── components/            # 컴포넌트별 스타일
│   │   ├── Header.styles.ts
│   │   ├── Button.styles.ts
│   │   └── ...
│   └── screens/               # 화면별 스타일
│       ├── HomeScreen.styles.ts
│       ├── WalkScreen.styles.ts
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
import { styles } from "@/styles/screens/WalkScreen.styles";
import { createUserPetWalk } from "@/services";
import type { UserPetWalkCreateDTO } from "@/types/walk";

export function WalkScreen() {
  useEffect(() => {
    // 산책 목록 API 연동 시 로드
  }, []);

  return (
    <View style={styles.container}>
      <Header title="산책" />
      <StatCard label="거리" value="2.5 km" />
    </View>
  );
}
```

## 스타일 분리

### 원칙
- **모든 스타일은 별도 파일로 분리**
- 인라인 스타일(`style={{ ... }}`) 사용 금지
- `StyleSheet.create`은 `.styles.ts` 파일에만 작성

### 구조

```typescript
// src/screens/WalkScreen.tsx (컴포넌트)
import { styles } from "@/styles/screens/WalkScreen.styles";

export function WalkScreen() {
  return <View style={styles.container}>...</View>;
}

// src/styles/screens/WalkScreen.styles.ts (스타일)
import { StyleSheet } from "react-native";
import { colors } from "@/styles/colors";
import { spacing } from "@/styles/spacing";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
  },
});
```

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
- [ ] 인라인 스타일이 아닌 StyleSheet를 사용했는가?
- [ ] 스타일은 별도 `.styles.ts` 파일로 분리했는가?
- [ ] 절대 경로 (`@/`)를 사용했는가?
- [ ] 하드코딩된 색상/spacing 대신 상수를 사용했는가?
- [ ] PropTypes 또는 TypeScript 타입을 정의했는가?

## 명명 규칙

### 파일명
- 컴포넌트: `PascalCase.tsx` (예: `WalkScreen.tsx`)
- 스타일: `PascalCase.styles.ts` (예: `WalkScreen.styles.ts`)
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
2. 스타일 파일 생성 (`.styles.ts`)
3. 재사용 가능하면 `components/common/`에 배치
4. `index.ts`에 export 추가

### API 추가 시
1. `types/`에 타입 정의 (백엔드 DTO 필드명·타입 맞춤)
2. `services/`에 `*Services.ts` 작성 (`client.get/post/...` 에 경로 문자열 직접 지정)
3. `services/index.ts`에 export 추가

### 스타일 수정 시
- 컴포넌트 파일이 아닌 `.styles.ts` 파일 수정
- 하드코딩 금지, `colors`, `spacing` 상수 사용
