# 산책 경로 구간 저장·재조회

2026-11-18 작업. 기존 현재 속도·출발/도착·진행 중 구간 분리 수정 위에 추가했다. 양 저장소 모두 미커밋 상태이며 사용자 PostgreSQL DB를 변경하지 않았다.

## 원인과 수정 파일

진행 중에는 `startsNewSegment`를 갖고 있었지만 저장 요청은 위도·경도·정확도만 보냈고, DB·응답에도 구간 필드가 없었다. 결과 상세와 날짜 통합 지도 변환도 좌표만 재구성하여 경계를 잃었다.

프론트:
- `app/src/types/walk.ts`: 포인트 요청/응답·화면 포인트·다중 산책 경로에 segmentIndex 추가.
- `app/src/services/walkServices.ts`: 기존 순차 저장 유지. 산책마다0부터 시작해 startsNewSegment마다 증가한 번호를 포인트별 전송. 이미 조회된 번호는 재사용.
- `app/src/utils/walkTracking.ts`: ID 오름차순 저장 포인트 변환을 공통화. segmentIndex 변경 또는 진행 중 startsNewSegment에서 새 선을 시작. 누락/null은0. 구간 번호로 좌표를 재정렬하거나 서로 떨어진 같은 번호를 합치지 않음.
- `app/src/screens/WalkResultScreen.tsx`: 종료 직후 상세 로드·새로고침·과거 개별 상세에 공통 변환 사용. 라우터 메모리가 없어도 상세 API로 복원.
- `app/src/screens/WalkHistoryScreen.tsx`: 선택 날짜의 각 산책 상세도 같은 변환 사용, 색상/번호 유지.
- 지도 컴포넌트·SCSS는 이번 추가 작업에서 변경하지 않음. 현재 작업 트리에 있던 Google/Kakao의 공통 splitWalkPath 사용과 전체 양끝 라벨 구현을 그대로 활용.

백엔드:
- `PetWalkPoint.java`: nullable Integer segmentIndex(기본0) → pet_walk_point.segment_index.
- `PetWalkPointCreateDTO.java`, `PetWalkPointDTO.java`: 선택적 Integer 필드 추가.
- `UserPetWalkService.java`: 음수 번호는 HTTP400, 누락은0으로 저장.
- `UserPetWalkMapper.java`: 기존 DB null도 응답0으로 변환.
- `UserPetWalk.java`: @OrderBy("id ASC")로 조회 순서를 보장.
- `src/main/resources/schema.sql`: 신규 DB의 컬럼·기본값·음수 CHECK 추가.
- `docs/sql/add-walk-point-segment-index.sql`: 기존 PostgreSQL용 검토 가능한 추가 SQL. 자동 실행 파일이 아니며 사용자 DB에는 적용하지 않음.
- `WalkSegmentPersistenceTest.java`: 실제 서비스/MapStruct/컨트롤러/H2 저장 후 재조회, 기존 데이터 호환, 음수 거부, 구 스키마 업그레이드 검사.

## API·DB 계약

기존 URL 유지:

```http
POST /api/pet-walks/{walkId}/points
Content-Type: application/json

{"latitude":37.5,"longitude":127.0,"accuracy":10,"segmentIndex":1}
```

저장 응답 및 `GET /api/pet-walks/{walkId}`의 points에 segmentIndex가 포함된다. 0부터 시작하는 산책 내 구간 번호이며 한 구간에 여러 점이 속한다. 반복 재개2회는 예를 들어 `[0,0,1,1,2,2]`이다. 다른 반려동물 산책도 독립적으로0부터 시작한다. 실제 측정 시각은 이번에 저장하지 않으며, 구간 복원은 번호와 기존 포인트 ID 순서만 사용한다.

기존 요청에서 번호를 생략해도0으로 저장한다. 기존 행의 누락/null은 응답과 프론트에서0으로 간주하므로 하나의 경로를 유지한다. 구간 정보 없이 이미 저장한 산책의 과거 일시정지 지점은 추정 복원하지 않는다.

배포 순서: 대상 DB 백업/변경 검토 → 추가 SQL 적용 → 새 백엔드 반영 및 저장/조회 응답 확인 → 프론트 반영. 새 프론트만 구 백엔드에 연결하면 구간 필드가 버려질 수 있다. 프로젝트에는 Flyway/Liquibase가 없고 현재 Hibernate ddl-auto=update이므로, 직접 DB 변경을 통제하는 환경에서는 검토한 SQL 적용 후 validate 등 해당 환경의 운영 정책을 사용해야 한다. 설정은 이번에 변경하지 않았다.

추가 SQL은 nullable 컬럼과 기본0만 추가한다. 기존 좌표/기록 삭제나 UPDATE는 없다. 음수는 API와 신규/마이그레이션 SQL CHECK로 거부한다. 구간 번호의 연속성/단조 증가는 서버에서 강제하지 않으며 프론트는 번호가 바뀔 때마다 끊어 잘못된 직선 연결을 피한다.

## 실제 검증

- Windows / Node24 / pnpm / Vite6 / Java21 / Gradle wrapper. 백엔드 기준 c4931b3의 격리 사본에 현재 변경 파일을 복사해 테스트했다. SQL 초기화를 끄고 내장 H2만 사용했으며 사용자 PostgreSQL·외부 LLM·S3에 연결하지 않았다.
- 프론트 프로덕션 빌드 통과. 큰 번들 경고 유지.
- TypeScript 검사 기존18건과 진단 내용 동일, 신규0. 타입 검사는 전체 성공으로 표시하지 않는다.
- 프론트 구간 직렬화/복원10개 통과: 실제 진행 상태 함수로2회 재개→3구간·24m, 실제 저장 서비스 payload, ID 역순 응답 정렬, 종료 직후/메모리 없는 재조회/개별 상세/날짜 통합용 공통 변환, 두 번째 펫, 중단 없는 산책, 누락/null 기록, 재직렬화, 같은 번호가 다시 나타날 때 잘못 합치지 않음. API 저장 자체는 이 프론트 검사에서 mock이다.
- Google/Kakao 실제 TSX+SDK mock14개 통과: 각 지도에서 저장 구간3개·전체 출발/도착, 동일 끝점/한점 통합 라벨, 기존 무구간 경로1개, 날짜 통합의 첫 산책3구간+둘째 산책1구간 및 각 산책 번호/색상.
- 기존 GPS/현재 속도 hook18개와 순차 저장·부분 실패12개 재실행 통과.
- 백엔드58개 통과: 구간 저장/조회·마이그레이션4, 기존 산책 서비스20·컨트롤러8·저장소3, 기존 AI23. 신규4개는 MockMvc의 실제 JSON 바인딩→서비스→JPA/H2→MapStruct 응답을 검증한다. 두 번 재개한6점을 저장하고 영속성 컨텍스트를 비워3회 새 GET, 날짜 목록 조회 후 상세 재조회하여 `[0,0,1,1,2,2]` 및 ID 순서를 확인했다. 음수 요청은400과 포인트 미생성 확인. 구 스키마 H2에 SQL을2회 적용하여 기존 행 보존·기본0·음수 CHECK 확인.
- git diff --check 통과. 커밋·Push·Merge 안 함.

검사 명령:

```powershell
# frontend/app
pnpm build
pnpm exec tsc --noEmit --pretty false

# backend, Java21
./gradlew.bat test --tests '*WalkSegmentPersistenceTest' --tests '*UserPetWalk*Test' --tests '*WalkReportServiceTest'
```

프론트의 추가 검증 도구는 이번 작업 공간에만 두었으며 package.json/CI에 일회성 스크립트를 추가하지 않았다.

**미검증:** 실제 휴대폰 GPS·실제 Google/Kakao SDK 렌더링, 브라우저에서 저장→새로고침→기록 재진입까지 연결한 E2E, PostgreSQL에서의 실제 마이그레이션 실행/성능. 반복 새 HTTP 조회와 프론트 변환/SDK 모의 검사를 실제 브라우저 새로고침 성공으로 표현하지 않는다. 앞선 SDK 로드 실패를 이번 작업에서 해결했다고 주장하지 않는다.

## 팀원 화면 재현

1. 승인된 테스트 DB에 추가 SQL 적용 후 새 백엔드를 실행한다. 실제 운영/사용 중 DB에 임의 실행하지 않는다. 프론트 API 주소와 지도 키·접속 도메인을 맞춘다.
2. 반려동물 선택→산책 시작→몇 점 수집→일시정지→다른 위치 이동→재개→몇 점 수집. 한 번 더 반복해 총3구간을 만든다.
3. 종료 요청의 포인트 번호가0/1/2인지, 저장 응답과 상세 points에도 같은 번호가 있는지 확인한다. ID 순서와 좌표도 비교한다.
4. 종료 직후 결과에서3개 선 확인→주소 새로고침 후3개 선 확인→기록 목록에서 해당 개별 상세를 다시 열어3개 선 확인. 출발/도착은 전체 처음/끝에만 있어야 한다.
5. 같은 날짜에 다른 산책을 하나 더 저장한다. 날짜 지도에서 첫 산책의3구간은 같은 색/번호, 둘째 산책은 별도 색/번호로 표시되어야 한다.
6. Google/Kakao 각각 확인한다. 시작/끝이 같은 경우 또는 한 좌표는 출발·도착 통합 라벨이 하나여야 한다.
7. 일시정지 없는 새 기록, segmentIndex가 없는/null인 기존 기록은 한 경로인지 확인한다. 구간 정보 없이 과거에 잃어버린 경계는 복원 대상으로 보지 않는다.
