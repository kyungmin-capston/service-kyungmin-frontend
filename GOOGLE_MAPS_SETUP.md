# Google Maps API 통합 가이드

## 📋 개요

이 가이드는 반려동물 산책 앱에 Google Maps API를 통합하는 방법을 설명합니다.

## 🚀 설치 및 설정

### 1. 패키지 설치

```bash
pnpm add @react-google-maps/api
```

### 2. Google Maps API 키 발급

#### 2.1 Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. 좌측 메뉴에서 "APIs & Services" → "Library" 클릭
4. "Maps JavaScript API" 검색 후 활성화
5. "Geolocation API"도 검색 후 활성화 (위치 추적용)

#### 2.2 API 키 생성

1. "APIs & Services" → "Credentials" 클릭
2. "+ CREATE CREDENTIALS" → "API key" 선택
3. API 키 복사 (나중에 사용)

#### 2.3 API 키 보안 설정 (중요!)

1. 생성된 API 키 옆의 편집 아이콘 클릭
2. "Application restrictions" 섹션에서:
   - "HTTP referrers (web sites)" 선택
   - "Add an item" 클릭
   - 개발: `http://localhost:*` 추가
   - 프로덕션: 실제 도메인 추가 (예: `https://yourdomain.com/*`)
3. "API restrictions" 섹션에서:
   - "Restrict key" 선택
   - "Maps JavaScript API" 체크
   - "Geolocation API" 체크
4. "Save" 클릭

### 3. 환경 변수 설정

프로젝트 루트에 `.env` 파일 생성:

```env
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

`.env` 파일을 `.gitignore`에 추가:

```gitignore
# Environment variables
.env
.env.local
```

## 📱 기능 설명

### 실시간 위치 추적

`MapView` 컴포넌트는 다음 기능을 제공합니다:

1. **현재 위치 표시**: GPS를 사용하여 실시간 위치 표시
2. **경로 그리기**: 산책 경로를 지도에 선으로 표시
3. **거리 계산**: Haversine 공식을 사용한 정확한 거리 측정
4. **자동 중심 이동**: 사용자 이동에 따라 지도 중심 자동 조정

### 거리 계산 알고리즘

```typescript
// Haversine formula를 사용한 두 지점 간 거리 계산
const calculateDistance = (lat1, lon1, lat2, lon2) => {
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
  return R * c; // km 단위
};
```

### 운동량 계산

속도는 다음 공식으로 계산됩니다:

```
속도 (km/h) = 거리 (km) / (시간 (초) / 3600)
```

칼로리 소모량 추정 (WalkResultScreen):

```typescript
// 간단한 추정: 1km당 약 50kcal
const calories = Math.floor(parseFloat(distance) * 50);
```

더 정확한 계산이 필요한 경우:

```typescript
// 체중 고려 (kg당 1km당 1kcal)
const userWeight = 70; // kg
const calories = Math.floor(parseFloat(distance) * userWeight);
```

## 🔧 사용 방법

### WalkScreen에서 사용

```typescript
import { MapView } from "../components/common/MapView";

// 컴포넌트 내부
const [distance, setDistance] = useState(0);

const handleDistanceUpdate = useCallback((newDistance: number) => {
  setDistance(newDistance);
}, []);

return (
  <View style={styles.mapContainer}>
    <MapView 
      isTracking={isWalking && !isPaused} 
      onDistanceUpdate={handleDistanceUpdate} 
    />
  </View>
);
```

## 🐛 문제 해결

### API 키 오류

**증상**: "This API key is not authorized to use this service or API"

**해결**:
1. API 키가 올바른지 확인
2. Maps JavaScript API가 활성화되었는지 확인
3. API 키 제한 설정이 올바른지 확인

### 위치 권한 오류

**증상**: "User denied Geolocation"

**해결**:
1. 브라우저 설정에서 위치 권한 허용
2. HTTPS 사용 (HTTP는 일부 브라우저에서 위치 API 차단)

### 지도가 표시되지 않음

**증상**: 빈 화면 또는 로딩 중

**해결**:
1. `.env` 파일이 올바른 위치에 있는지 확인
2. 환경 변수가 `VITE_` 접두사로 시작하는지 확인
3. 개발 서버 재시작: `pnpm dev`

## 💰 요금 정보

Google Maps API는 무료 티어를 제공합니다:

- **Maps JavaScript API**: 월 28,000회 로드 무료
- **Geolocation API**: 월 40,000회 요청 무료

일일 평균 사용자 100명 기준:
- 1인당 1일 2회 산책 = 200 API 호출/일
- 월 6,000 API 호출 (무료 한도 내)

자세한 내용: [Google Maps Platform 요금](https://cloud.google.com/maps-platform/pricing)

## 📊 성능 최적화

### 위치 업데이트 최적화

```typescript
navigator.geolocation.watchPosition(
  callback,
  errorCallback,
  {
    enableHighAccuracy: true,  // GPS 우선 사용
    maximumAge: 0,            // 캐시된 위치 사용 안 함
    timeout: 5000,            // 5초 타임아웃
  }
);
```

### 메모리 최적화

- 컴포넌트 언마운트 시 `watchPosition` 정리
- 불필요한 리렌더링 방지를 위해 `useCallback` 사용

## 🚀 다음 단계

1. **거리 단위 변환**: km ↔ miles 토글 기능 추가
2. **경로 저장**: 산책 경로를 데이터베이스에 저장
3. **통계 분석**: 주간/월간 산책 통계
4. **공유 기능**: 산책 경로 이미지로 저장 및 공유
5. **친구 추적**: 여러 사용자의 실시간 위치 공유

## 📝 참고 자료

- [Google Maps JavaScript API 문서](https://developers.google.com/maps/documentation/javascript)
- [React Google Maps API 문서](https://react-google-maps-api-docs.netlify.app/)
- [Geolocation API 문서](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
