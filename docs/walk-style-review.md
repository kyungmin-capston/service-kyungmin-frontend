# PR #11 산책 SCSS 스타일 리뷰 반영

## 변경 사항
- 삭제: `app/src/styles/screens/WalkHistoryScreen.styles.ts`, `WalkResultScreen.styles.ts`. 이 호환 계층의 참조는 없습니다.
- `WalkHistoryScreen.tsx`: 거리 막대 높이/강도 색상, 기록 강도 배지 색상/테두리, 경로 범례 색상을 SCSS modifier로 선택합니다. 선택 날짜도 클래스 조합으로 처리합니다.
- `WalkResultScreen.tsx`: AI 강도 색상을 SCSS modifier로 선택합니다.
- `KakaoMapView.tsx`: CustomOverlay 번호의 `Object.assign(number.style, ...)`를 제거하고 SCSS 클래스만 붙입니다.
- `styles/abstracts/_walk-presentation.scss`: 기존 강도 색상과 6개 경로 색상을 사용하는 공통 SCSS mixin입니다.
- `WalkHistoryScreenStyle.scss`, `WalkResultScreenStyle.scss`, `MapViewStyle.scss`: 기존 선언을 유지하고 상태 modifier만 추가했습니다.
- `StatCard.tsx`/`StatCardStyle.scss`: 사용처가 없는 iconColor prop 및 인라인 배경색을 제거하고 기본 아이콘 색상을 SCSS로 이전했습니다. 기존 산책 사용처는 색상 prop을 전달하지 않습니다.
- `utils/walkHistory.ts`: UI 색상 값을 제거하고 강도별 라벨만 유지합니다.
- `WalkScreen`, GPS hook/권한 처리, 저장 API, Google 지도 코드, 반려동물 모달, 공통 헤더에는 기능 변경이 없습니다. 기록/결과 화면의 JSX 앞 비즈니스 로직도 동일합니다.

거리 막대는 기존 0~88px 범위의 계산을 유지하고 1px 단위의 SCSS 높이 클래스를 선택합니다. 기존 소수 픽셀과의 차이는 최대 0.5px입니다. 강도 색상·경로 색상과 크기는 기존 값을 유지합니다.

## classStyle 사용 범위
현재 dev는 React Native Web의 View/Text/TouchableOpacity/ScrollView에 SCSS 클래스를 연결할 때 공통 `classStyle`을 사용합니다. 이 프로젝트 방식을 유지했습니다. 화면별 TypeScript 스타일 객체·StyleSheet·인라인 객체/배열을 만들지 않습니다. 모달의 선택/비활성 상태 등 기존 dev의 클래스 modifier도 유지합니다. DOM 요소에는 `className`을 사용합니다.

## 지도 SDK에서 남기는 옵션
- Kakao Polyline의 좌표/path, strokeColor/weight/opacity/style 및 지도 bounds/overlay 좌표는 SDK 옵션입니다.
- Google Marker의 좌표·label/icon SVG 심벌 옵션(fillColor, strokeColor, scale 등), Polyline options와 fitBounds는 SDK API가 받는 값입니다.
- 지도 선/마커는 SDK가 그리는 요소라 일반 SCSS로 제어할 수 없는 옵션을 유지했습니다. TypeScript의 경로 색상 배열은 지도 SDK strokeColor 데이터에만 쓰입니다. 화면 범례와 CustomOverlay 번호의 색상·모양은 SCSS입니다.
- SDK 자체가 내부적으로 생성하는 위치/변환 스타일은 이 변경에서 수정하지 않습니다. CustomOverlay에 직접 지정하던 UI 인라인 스타일은 제거했습니다.

## 이번 변경 후 실행 결과
- `pnpm build`: 통과. 기존 큰 번들 경고 유지. 새 Sass 경고는 정리했습니다.
- `pnpm --filter app exec tsc --noEmit`: 오류 18개, 최신 dev(fe118f1) 기준 진단과 전체 동일. 신규 0개.
- 당시 수동 검증 스크립트로 핵심 검사 7개 통과(현재 스크립트와 실행 명령은 제거): GPS 정상/노이즈 필터, 경과 시간/속도, 일별 집계 단위, 날짜/시간, 알 수 없는 강도, 컴파일된 SCSS modifier 전체(높이 0~88, 강도 5종, 경로 6색) 및 인라인 UI 값 부재.
- H2/FakeLlmClient/모의 GPS 브라우저 회귀: A/B 선택→시작→일시정지(시간/거리 고정)→재개→종료→대표 AI→기록→B 상세 AI 통과.
- H2 API: 반려동물별 포인트 29개 및 리포트 확인. A의 두 번째 경로는 API fixture로 추가해 A=2/B=1 목록·요약·범례 분리 확인.
- 브라우저 computed style: AI HIGH 주황색, 기록 GOOD 녹색/HIGH 주황색 테두리, VERY_LOW 막대 88px, 범례 파랑/녹색을 확인했습니다. 해당 요소들의 style 속성은 null입니다.
- 이번 테스트는 기존 개발 서버와 충돌하지 않는 localhost:5174/별도 H2:8081에서 수행했습니다. H2 프로세스 소유권 확인 후 fixture를 생성했고, LLM 비활성화 및 로컬 S3 모의 서버를 사용했습니다.
- 카카오 키는 5174 도메인을 허용하지 않아 SDK 401 및 로드 오류가 발생했습니다. 따라서 이번 변경 후 실제 지도 선/CustomOverlay 번호의 실표시 성공은 주장하지 않습니다. 데이터·범례·컴파일된 번호 스타일과 지도 처리 코드 보존을 검사했습니다.
- 실제 휴대폰 GPS·Google 지도·유료 AI·전체 화면/해상도 회귀는 미검증입니다. 이전 브라우저 실제 Geolocation은 timeout(code 3), 수집 좌표 0개였으며 이번에 성공한 것으로 바꾸지 않습니다.
- 이전 백엔드 66개 테스트 결과를 이번에 다시 실행한 것으로 표시하지 않습니다. 이번 변경은 프론트 스타일 리팩토링입니다.

## 재현 방법
이번 PR에서 사용했던 수동 검증 스크립트와 전용 명령은 정리했습니다. 아래 명령은 현재 유지하는 빌드·타입 검사입니다. 앞서 기록한 7개 검사는 과거 실행 결과이며, 현재 정식 자동 테스트나 이번 정리 후 재실행 결과를 의미하지 않습니다.

```powershell
pnpm build
pnpm --filter app exec tsc --noEmit
```

[H2 테스트 환경](walk-integration-runbook.md)을 준비하고 다음을 확인하세요.
1. 계정과 API 주소가 격리 H2를 가리키는지 확인합니다. 포트 소유권을 확인하지 않은 서버에는 fixture를 생성하지 마세요.
2. A/B 선택 시 선택 카드/확정/비활성 버튼과 헤더 디자인이 유지되는지 확인합니다.
3. 모의 GPS로 산책을 시작하고 일시정지/재개 후 종료해 두 반려동물 기록과 AI 문구를 확인합니다.
4. 같은 날짜의 두 번째 경로를 추가하고 A의 파랑/녹색 범례와 B 전환 시 1개만 남는지 확인합니다.
5. 기록 막대와 강도 배지, AI 강도 요소의 modifier 및 computed color/height를 확인합니다. 화면 코드에서 style 객체가 생성되지 않아야 합니다.
6. Kakao 허용 도메인(기존 설정은 localhost:5173)에서 지도 선/번호와 범례 색상이 맞는지 추가 확인합니다. 다른 포트의 SDK 거부를 코드 회귀와 구분하세요.
7. 테스트 후 이번에 시작한 서버만 종료하고 임시 실행 설정을 제거합니다. 사용자 기존 서버/DB 데이터는 조작하지 않습니다.


## 검증 보조 스크립트 정리
`scripts/verify-walk.mjs`는 스타일 리뷰 때 유틸 함수와 생성된 CSS/소스 문자열을 한 번에 점검하기 위해 추가한 수동 보조 도구였습니다. 루트 package.json에 전용 명령을 연결했지만, CI는 빌드만 실행하고 이 스크립트를 실행하지 않았습니다. 기존 dev에는 테스트 runner/테스트 명령/프론트 테스트 디렉터리가 없었습니다.

이 스크립트는 빌드 산출물(app/dist/assets의 첫 CSS 파일)에 의존하며, 89개 높이 클래스·특정 파일 삭제·정규식 등 이번 구현 구조에 결합돼 있었습니다. 실제 저장 요청·브라우저 GPS·AI 생성·지도 SDK 동작을 검증하지 않습니다. 정식 회귀 테스트로 유지하려면 함수 단위 테스트와 UI/스타일 검사를 분리하고 팀 테스트 체계·CI 실행 규칙을 먼저 정해야 합니다.

현재 PR의 불필요한 검증 파일 정리를 위해 스크립트와 package.json 전용 명령을 제거했습니다. 앱의 dev/build 명령, 의존성, CI, 산책 기능·SCSS는 변경하지 않았습니다. 이전 7개 검사·H2 회귀 결과 및 미검증 범위는 이 문서에 그대로 남깁니다.
