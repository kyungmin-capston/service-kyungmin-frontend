# 산책 기록 API 연동 가이드

## 개요

산책 기록 기능은 Google Maps API를 사용하여 실시간으로 GPS 위치를 추적하고, 산책 데이터를 서버에 저장합니다.

## API 구조

### Google Maps API (프론트엔드)
- **목적**: 실시간 GPS 추적 및 지도 표시
- **사용 위치**: `src/components/common/MapView.tsx`
- **기능**:
  - 현재 위치 추적
  - 이동 경로 표시 (Polyline)
  - 거리 계산 (Haversine formula)

### 산책 기록 API (백엔드)
- **목적**: 산책 데이터 저장/조회
- **사용 위치**: `src/services/api/walkApi.ts`
- **기능**:
  - 산책 기록 저장
  - 산책 기록 조회
  - 월별 통계 조회

## Google Maps API 설정

### 1. API 키 발급

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. "API 및 서비스" → "라이브러리" 이동
4. "Maps JavaScript API" 검색 및 활성화
5. "사용자 인증 정보" → "사용자 인증 정보 만들기" → "API 키" 선택
6. API 키 복사

### 2. 환경 변수 설정

```bash
# .env 파일 생성
cp .env.example .env

# .env 파일 편집
VITE_GOOGLE_MAPS_API_KEY=your_actual_google_maps_api_key
```

### 3. 동작 확인

1. `pnpm dev` 실행
2. 산책 화면으로 이동
3. "산책 시작" 버튼 클릭
4. 지도가 표시되고 현재 위치로 이동하는지 확인

## 산책 데이터 흐름

### 1. 산책 시작 (WalkScreen)

```typescript
// 사용자가 "산책 시작" 버튼 클릭
handleStartWalk()
  ↓
// 시작 시간 기록
setStartTime(new Date().toISOString())
  ↓
// MapView 컴포넌트가 GPS 추적 시작
<MapView isTracking={true} onDistanceUpdate={handleDistanceUpdate} />
```

### 2. GPS 추적 중 (MapView)

```typescript
// Geolocation API로 위치 추적
navigator.geolocation.watchPosition()
  ↓
// 새 위치 추가 및 거리 계산
calculateDistance(이전위치, 현재위치)
  ↓
// 부모 컴포넌트에 업데이트 전달
onDistanceUpdate(총거리, 경로배열)
```

### 3. 산책 종료 (WalkScreen → WalkResultScreen)

```typescript
// 사용자가 "종료" 버튼 클릭
handleStop()
  ↓
// 결과 화면으로 이동 (state 전달)
navigate("/walk-result", {
  state: {
    duration,      // 초 단위
    distance,      // km 단위
    path,          // 위치 배열
    startTime,     // ISO 시작 시간
  }
})
  ↓
// WalkResultScreen에서 자동 저장
useEffect(() => {
  saveWalk({
    startTime,
    endTime: new Date().toISOString(),
    duration,
    distance,
    avgSpeed,
    calories,
    path,
  })
}, [])
```

### 4. 산책 기록 조회 (WalkHistoryScreen)

```typescript
// 월별 데이터 조회
const data = await getMonthlyWalkData(2026, 5);
  ↓
// 30일 캘린더 표시
data.days.forEach(day => {
  // day.date: "2026-05-05"
  // day.totalDistance: 3.2
  // day.totalDuration: 2700
  // day.walks: [...]
})
```

## Mock 모드에서 실제 API로 전환

### 1. 백엔드 API 서버 설정

`.env` 파일에 API 서버 URL 추가:

```bash
VITE_API_BASE_URL=https://your-backend-api.com
```

### 2. Mock 모드 비활성화

`src/services/api/walkApi.ts` 파일 수정:

```typescript
const USE_MOCK = false;  // true에서 false로 변경
```

### 3. API 엔드포인트 확인

서버 스펙에 맞게 `src/services/api/config.ts` 확인:

```typescript
export const API_ENDPOINTS = {
  // 산책 기록
  WALKS: "/walks",
  WALK_DETAIL: (id: number) => `/walks/${id}`,
  WALK_CREATE: "/walks",
  WALK_DELETE: (id: number) => `/walks/${id}`,
  WALK_STATS: "/walks/stats",
  WALK_MONTHLY: (year: number, month: number) => `/walks/monthly/${year}/${month}`,
};
```

## API 응답 형식

### 산책 기록 저장 (POST /walks)

**요청:**
```json
{
  "startTime": "2026-05-05T09:00:00.000Z",
  "endTime": "2026-05-05T09:45:00.000Z",
  "duration": 2700,
  "distance": 3.2,
  "avgSpeed": 4.27,
  "calories": 180,
  "path": [
    { "lat": 37.5665, "lng": 126.9780, "timestamp": 1714881600000 },
    { "lat": 37.5670, "lng": 126.9785, "timestamp": 1714881605000 }
  ]
}
```

**응답:**
```json
{
  "id": 123,
  "startTime": "2026-05-05T09:00:00.000Z",
  "endTime": "2026-05-05T09:45:00.000Z",
  "duration": 2700,
  "distance": 3.2,
  "avgSpeed": 4.27,
  "calories": 180,
  "path": [...],
  "date": "2026-05-05"
}
```

### 월별 산책 데이터 조회 (GET /walks/monthly/:year/:month)

**응답:**
```json
{
  "year": 2026,
  "month": 5,
  "days": [
    {
      "date": "2026-05-05",
      "walks": [
        {
          "id": 123,
          "startTime": "2026-05-05T09:00:00.000Z",
          "endTime": "2026-05-05T09:45:00.000Z",
          "duration": 2700,
          "distance": 3.2,
          "avgSpeed": 4.27,
          "calories": 180,
          "path": [...],
          "date": "2026-05-05"
        }
      ],
      "totalDistance": 3.2,
      "totalDuration": 2700,
      "totalCalories": 180
    }
  ],
  "stats": {
    "totalWalks": 15,
    "totalDistance": 48.5,
    "totalDuration": 40500,
    "avgDistance": 3.23,
    "avgDuration": 2700
  }
}
```

### 산책 통계 조회 (GET /walks/stats)

**요청 파라미터:**
- `startDate` (optional): 시작 날짜 (YYYY-MM-DD)
- `endDate` (optional): 종료 날짜 (YYYY-MM-DD)

**응답:**
```json
{
  "totalWalks": 15,
  "totalDistance": 48.5,
  "totalDuration": 40500,
  "avgDistance": 3.23,
  "avgDuration": 2700
}
```

## 거리 계산 공식

Haversine formula를 사용하여 두 GPS 좌표 간 거리 계산:

```typescript
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // 지구 반지름 (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // km
};
```

## 칼로리 계산

현재는 간단한 공식 사용:

```typescript
const calories = Math.floor(distance * 50);
// 예: 3.2km × 50 = 160 kcal
```

더 정확한 계산을 원하면 다음 요소 추가:
- 사용자 체중
- 평균 속도
- 지형 (평지/오르막)

## 문제 해결

### Google Maps API 키 에러

```
Error: Google Maps JavaScript API error: InvalidKeyMapError
```

**해결:**
1. API 키가 올바른지 확인
2. Google Cloud Console에서 "Maps JavaScript API"가 활성화되어 있는지 확인
3. API 키에 HTTP 제한이 설정되어 있지 않은지 확인

### GPS 위치 추적 안 됨

```
Error getting location: User denied geolocation
```

**해결:**
1. 브라우저에서 위치 권한 허용
2. HTTPS 환경에서 실행 (HTTP는 Geolocation API 사용 불가)
3. Chrome DevTools의 Sensors 탭에서 위치 시뮬레이션 가능

### 거리가 계산되지 않음

**확인 사항:**
1. GPS 위치가 실제로 변경되고 있는지 확인
2. `isTracking` prop이 true인지 확인
3. `onDistanceUpdate` 콜백이 제대로 전달되었는지 확인

## 추가 기능 구현 예정

- [ ] 산책 경로 재생 (지도에서 이동 경로 애니메이션)
- [ ] 산책 친구 초대 및 함께 추적
- [ ] 산책 목표 설정 (일일/주간 목표)
- [ ] 산책 루트 저장 및 공유
- [ ] 반려견별 산책 기록 관리

## 참고 문서

- [Google Maps JavaScript API](https://developers.google.com/maps/documentation/javascript)
- [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
- [Haversine Formula](https://en.wikipedia.org/wiki/Haversine_formula)
