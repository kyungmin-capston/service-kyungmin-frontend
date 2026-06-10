# 카카오맵 API 설정 가이드

산책 화면(`WalkScreen`)에서 카카오맵을 사용합니다. Google Maps 키보다 **카카오 키가 우선** 적용됩니다.

## 1. 카카오 개발자 앱 등록

1. [Kakao Developers](https://developers.kakao.com/) 로그인
2. **내 애플리케이션** → 애플리케이션 추가
3. **앱 키** → **JavaScript 키** 복사

## 2. 플랫폼 설정 (필수)

**앱 설정 → 플랫폼 → Web** 등록:

| 환경 | 사이트 도메인 |
|------|----------------|
| 로컬 개발 | `http://localhost:5173` |
| 배포 | 실제 서비스 URL (예: `https://your-domain.com`) |

도메인이 등록되지 않으면 지도 SDK 로드가 실패할 수 있습니다.

## 3. .env 설정

```bash
cp app/.env.example app/.env
```

`app/.env`에 추가:

```env
VITE_KAKAO_MAP_API_KEY=여기에_JavaScript_키
```

## 4. 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 **산책** 탭 → 지도가 표시되는지 확인합니다.

## 5. GPS / HTTPS

- 위치 추적은 브라우저 **Geolocation API**를 사용합니다.
- 로컬(`localhost`)에서는 HTTP로도 동작합니다.
- 배포 시 HTTPS와 위치 권한 허용이 필요합니다.

## 관련 파일

- `app/src/components/common/KakaoMapView.tsx` — 지도·경로·GPS 추적
- `app/src/hooks/useKakaoMaps.ts` — SDK 로드
- `app/src/screens/WalkScreen.tsx` — 지도 컴포넌트 선택

## 문제 해결

| 증상 | 확인 사항 |
|------|-----------|
| 지도가 비어 있음 | JavaScript 키, Web 플랫폼 도메인 |
| `401` / 스크립트 오류 | 키 오타, 도메인 미등록 |
| 위치가 안 잡힘 | 브라우저 위치 권한, HTTPS(배포 환경) |
