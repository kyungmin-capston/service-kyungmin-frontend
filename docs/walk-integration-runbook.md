# 산책 통합 테스트 재현 안내

이 문서는 운영 DB·S3·유료 LLM을 사용하지 않고 Windows에서 검증한 방법입니다. 별도 테스트 디렉터리에서 실행하고, 서비스 주소를 확인한 뒤 가상 데이터만 만드세요. Python 3, Java 21, Node.js 및 pnpm이 필요합니다.

## 1. 백엔드 준비
백엔드 저장소에서 `gradlew.bat bootJar -x test`를 실행합니다. 2026-11-13 검증 당시 백엔드는 커밋 `c4931b3dd7a312d839bc5532e949eaade02e2e1f`의 로컬 dev 체크아웃(당시 원격보다 3커밋 뒤)이었고 소스 변경 없이 사용했습니다. 재현 시 팀이 합의한 백엔드 커밋을 사용하세요.

별도 테스트 디렉터리에 `h2-test.yml`을 아래 내용으로 작성합니다. `spring.config.location`으로 이 파일만 지정하므로 운영 application.yml을 읽지 않습니다.

```yaml
server:
  address: 127.0.0.1
  port: 8081
spring:
  datasource:
    url: jdbc:h2:mem:walk_merge_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DATABASE_TO_LOWER=TRUE
    username: sa
    password: ''
    driver-class-name: org.h2.Driver
  jpa:
    hibernate:
      ddl-auto: create-drop
    database: h2
    database-platform: org.hibernate.dialect.H2Dialect
    open-in-view: false
    show-sql: false
  sql:
    init:
      mode: never
s3:
  region: ap-northeast-2
  bucket: local-test-only
  object-prefix: test
  presigned-url-validity-days: 1
cors:
  allowed-origins: http://localhost:5173
llm:
  enabled: false
  provider: fake
  base-url: http://127.0.0.1:9
  api-key: test-only-unused
  chat-model: fake-chat
  report-model: fake-report
  timeout-seconds: 2
logging:
  level:
    root: WARN

```

## 2. 로컬 S3 시작 검사 대체
백엔드는 시작 시 S3 HEAD 검사를 수행합니다. 아래 파일을 `local-s3.py`로 저장하고 별도 터미널에서 `python local-s3.py`로 실행합니다. 업로드 기능은 테스트하지 않습니다.

```python
from http.server import HTTPServer,BaseHTTPRequestHandler
class MockS3(BaseHTTPRequestHandler):
 def do_HEAD(self):
  print('LOCAL_S3_HEAD',flush=True)
  self.send_response(200);self.end_headers()
 def log_message(self,*args):pass
HTTPServer(('127.0.0.1',19091),MockS3).serve_forever()

```

다른 PowerShell 터미널에서 아래 프로세스 전용 환경을 설정합니다. 가짜 자격증명이며 실제 키를 넣지 마세요.

```powershell
$env:AWS_ENDPOINT_URL_S3='http://127.0.0.1:19091'
$env:AWS_ACCESS_KEY_ID='local-test-only'
$env:AWS_SECRET_ACCESS_KEY='local-test-only'
$env:AWS_EC2_METADATA_DISABLED='true'
# 본인의 절대 경로로 지정
java -jar C:/path/to/backend/build/libs/app.jar --spring.config.location=file:C:/path/to/test/h2-test.yml
```

`local-s3.py` 터미널의 `LOCAL_S3_HEAD` 출력으로 S3 요청이 로컬로 향했는지 확인합니다. API는 127.0.0.1:8081에만 열립니다. llm.enabled=false이므로 FakeLlmClient를 사용합니다.

## 3. 가상 사용자와 반려동물 두 마리
빈 H2 서버가 시작된 뒤 아래를 `seed-h2.py`로 저장하고 `python seed-h2.py`로 한 번 실행합니다. 테스트 계정의 ID=1인 빈 DB 기준입니다. 기존 운영 API로 주소를 바꾸지 마세요.

```python
import urllib.request,json
base='http://127.0.0.1:8081'
def call(path,data=None):
 req=urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,headers={'Content-Type':'application/json','Origin':'http://localhost:5173'})
 with urllib.request.urlopen(req,timeout=10) as r:return json.load(r)
u=call('/api/users/signup',{'userName':'walk_merge_test','userPassword':'TestWalk2026!','userNickname':'통합테스트','userEmail':'test@example.invalid'})
uid=u['id'];print('H2 test user created',uid)
for name in ['테스트강아지A','테스트강아지B']:
 p=call('/api/pets',{'userId':uid,'petName':name,'petBirth':'2020-01-01','petWeight':10,'petBreed':'믹스'})
 print('H2 test pet created',p.get('id'))
with open('h2-fixture.json','w',encoding='utf-8') as f:json.dump({'userId':uid},f)

```

## 4. 프론트 실행과 브라우저 검증
프론트 저장소의 새 PowerShell 터미널에서:

```powershell
pnpm install --frozen-lockfile
$env:VITE_API_BASE_URL='http://127.0.0.1:8081'
$env:VITE_WALK_MOCK='true'
pnpm --filter app dev --host 127.0.0.1 --strictPort
```

기존 Kakao JavaScript 키는 로컬에서만 사용하고 저장소·PR·로그에 복사하지 마세요. 키의 등록 도메인이 `http://localhost:5173`인지 확인합니다. 브라우저는 `http://localhost:5173/walk`로 엽니다. 127.0.0.1:5173은 다른 Origin입니다.

반려동물 A/B 선택 → 선택 완료 → 산책 시작 → 20~40초 거리 누적 → 일시정지 → 시간 고정 확인 → 재개 → 종료 → 결과/AI 확인 → 산책 기록 보기 → A/B 전환 → B 상세/AI 및 새로고침 복원을 확인합니다. AI 응답에는 `(테스트 응답)`이 포함됩니다. 실제 유료 LLM 품질 검증은 아닙니다.

## 5. 같은 날짜의 두 번째 경로
첫 산책을 브라우저로 저장한 다음 아래를 `verify-multiroute.py`로 저장하고 실행합니다. 실행 중 첫 브라우저 산책과 같은 날짜를 입력하고, 기록 화면에서도 그 날짜를 선택하세요. 두 번째 경로는 API로 만든 fixture임을 테스트 결과에 명시하세요.

```python
import urllib.request,json
base='http://127.0.0.1:8081'
def call(path,data=None):
 req=urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,headers={'Content-Type':'application/json','Origin':'http://localhost:5173'})
 with urllib.request.urlopen(req,timeout=10) as r:return json.load(r) if r.status!=204 else None
from datetime import date
test_date=date.fromisoformat(input('첫 브라우저 산책과 같은 날짜 선택 (YYYY-MM-DD): ').strip())
date_key=test_date.isoformat()
w=call('/api/pet-walks',{'petId':1,'distance':120,'averageSpeed':4,'startAt':date_key+'T16:00:00.000','endAt':date_key+'T16:02:00.000'})
for lat,lng in [(37.5655,126.977),(37.566,126.977),(37.5665,126.977)]:call('/api/pet-walks/'+str(w['id'])+'/points',{'latitude':lat,'longitude':lng,'accuracy':10})
call('/api/ai/walk-report',{'walkId':w['id']})
for pet,expected in [(1,2),(2,1)]:
 walks=call('/api/pet-walks/pet/'+str(pet)); assert len(walks)==expected and all(x['petId']==pet for x in walks)
 summary=call(f'/api/pet-walks/pet/{pet}/summary?year={test_date.year}&month={test_date.month}')
 row=next(x for x in summary if x['walkDate']==date_key); assert row['walkCount']==expected
 print('PASS H2 pet',pet,'walk count and daily summary',expected)
print('Second route seeded through API in H2 only; first walk created through browser UI')

```

기록 화면을 새로고침해 A의 다른 색 경로 2개·번호 1/2·시각순 범례·횟수 2를 확인합니다. B 전환 시 경로/횟수 1개만 남는지 확인합니다.

## 6. 종료와 정리
브라우저 테스트를 마치면 프론트·백엔드·로컬 S3 터미널에서 Ctrl+C로 프로세스를 종료합니다. 위 환경 변수는 해당 터미널에만 적용되므로 터미널도 닫습니다. h2-test.yml과 생성된 h2-fixture.json을 제거합니다. H2는 메모리 DB이므로 서버 종료로 테스트 데이터가 사라집니다. 추적 .env나 운영 설정 파일은 수정하지 않습니다.

## 검증의 한계
실제 GPS/실제 기기·Google 지도·유료 LLM·운영 DB 쓰기·브라우저 오류 주입은 별도 검증입니다. SDK 도메인 불일치나 CORS 거부를 코드 회귀로 단정하지 마세요. 가짜 AI도 source=AI로 표시될 수 있습니다. 산책 개별 시간 반올림과 백엔드 일별 초 절삭으로 약 1초 차이가 관찰됐으며 기준 협의가 필요합니다.


## 최종 통합과 충돌 해결
프론트 최신 통합 대상은 `origin/dev`의 `fe118f147ae58f5112515bafb1cf46f821e21a00`입니다. 기존 `f117815` 병합의 충돌 6개를 수동 해결한 결과를 `543aa49`로 보존한 뒤 최신 dev를 추가 병합했습니다. 추가 변경은 PostDetailScreen.tsx의 게시글 접근 제한이며 추가 충돌은 없었습니다.

| 충돌 파일(app/src 기준) | 해결 방법 |
|---|---|
| components/common/MapView.tsx | 다중 경로 타입·번호·bounds를 유지하고 dev SCSS 컨테이너 사용 |
| screens/WalkHistoryScreen.tsx | 경로 조회·캐시·재시도·범례를 유지하고 SCSS 클래스 연결 |
| screens/WalkResultScreen.tsx | AI 자동 생성·생성 중 상태·출처·제목·팁·안내를 유지하고 SCSS 연결 |
| screens/WalkScreen.tsx | LocalDateTime·경과 시간 평균 속도·다중 반려동물 저장과 AI 요청 유지 |
| styles/screens/WalkHistoryScreen.styles.ts | 수정/삭제 충돌에서 경로 스타일을 SCSS에 통합. PR #11 스타일 리뷰 후 TS 호환 파일은 삭제하고 TSX에서 SCSS 클래스를 직접 선택 |
| styles/screens/WalkResultScreen.styles.ts | 수정/삭제 충돌에서 추가 AI 스타일을 SCSS에 통합. PR #11 스타일 리뷰 후 TS 호환 파일 삭제 |

공통 헤더와 기존 dev SCSS 선언을 유지했으며 ours/theirs 일괄 덮어쓰기는 하지 않았습니다. 주요 기능 파일은 위 화면들, KakaoMapView.tsx, services/walkServices.ts, types/walk.ts 및 types/kakao.d.ts입니다. 문서 파일은 docs/walk-integration-runbook.md입니다.

## 검사 명령과 결과 구분
프론트 루트에서 `pnpm build`, `pnpm --filter app exec tsc --noEmit`을 실행합니다. 당시 사용한 수동 보조 스크립트의 7개 검사는 GPS 정상/노이즈 필터, 경과 시간과 속도, 일별 집계 단위 변환, 로컬 날짜/시간, 알 수 없는 AI 강도, 컴파일된 스타일 존재를 확인했습니다. 해당 스크립트와 전용 명령은 PR 정리 과정에서 제거했으며, 아래 7개 통과 기록은 과거 실행 결과입니다. 현재 정식 자동 테스트로 제공하는 명령은 아닙니다.

이전 dev 병합 후 프로덕션 빌드와 핵심 검사 7개는 통과했습니다. TypeScript는 18개 오류로 당시 dev 단독 진단과 동일하고 신규 오류는 0개였습니다. 기능 브랜치 병합 전 기준 오류는 15개였습니다. 최신 fe118f1 추가 통합 후에도 프로덕션 빌드 및 핵심 검사 7개 재실행이 통과했고, 최신 dev 단독과 통합본 타입 오류는 각각 18개로 진단 전체 동일·신규 0개였습니다. H2 전체 E2E 및 백엔드 66개 테스트는 앞선 병합 후 실행 결과이며 추가 dev 병합 후 재실행하지 않았습니다. 산책 핵심 코드가 동일함을 diff로 확인했습니다.

백엔드 선택 테스트(66개 통과, 실패/오류/스킵 0):
```powershell
.\gradlew.bat test --tests '*UserPetWalkControllerTest' --tests '*UserPetWalkServiceTest' --tests '*UserPetWalkRepositoryTest' --tests '*WalkReportServiceTest' --tests '*FlexibleLocalDateTimeDeserializerTest' --tests '*OpenAiCompatibleLlmClientTest'
```

H2·모의 GPS·FakeLlmClient 브라우저 검증에서는 A/B 선택→시작→일시정지→재개→종료→결과/AI→기록→B 상세/AI→새로고침 복원을 확인했습니다. 각 반려동물의 GPS 20개와 리포트를 API에서도 확인했습니다. A의 두 번째 경로는 API fixture로 만들었으며 A=2개/B=1개 경로와 일별 횟수 분리를 확인했습니다.

실제 브라우저 Geolocation은 별도 localhost 페이지에서 앱과 동일한 옵션으로 호출했습니다. secureContext=true, API 존재, 권한 상태 prompt였으나 getCurrentPosition/watchPosition 모두 10초 후 시간 초과(code 3), 좌표 수집 0개였습니다. 실제 위치 수집 성공으로 판정하지 않았습니다. 실제 휴대폰 GPS·실제 앱 GPS 저장 E2E·Google 지도·유료 AI는 미검증입니다. 위치 좌표는 로그·파일·서버에 기록하지 않았고 검사 페이지와 서버는 정리했습니다.

기존 TypeScript 오류는 polyfills 1개, CreatePostScreen 3개, GroupsScreen 13개, HomeScreen 1개입니다. 전체 타입 검사는 통과 상태가 아닙니다. 개별/일별 시간의 반올림·절삭 차이, 활동 시간/경과 시간 기준, GPS 부분 저장 원자성 및 AI 생성 멱등성은 협의가 필요합니다. 브라우저 오류 주입, 모든 화면/해상도 회귀 검사는 미실행입니다.


## PR #11 스타일 리뷰 반영
`WalkHistoryScreen.styles.ts`, `WalkResultScreen.styles.ts`를 삭제했습니다. 강도·막대 높이·범례·카카오 CustomOverlay 번호의 UI 선언은 SCSS modifier로 관리합니다. dev의 `classStyle`은 React Native Web에 SCSS 클래스명을 전달하는 기존 공통 연결 기능으로만 사용하며 스타일 값을 선언하지 않습니다. 상세 범위와 이번 검사 결과는 [스타일 리뷰 검증](walk-style-review.md)을 참고하세요.


검증 보조 파일 정리: `scripts/verify-walk.mjs`는 CI에 연결되지 않은 PR 점검 도구였으므로 전용 실행 명령과 함께 제거했습니다. 산책 기능·SCSS·빌드/실행 경로는 변경하지 않았으며, 이전 테스트 결과와 수동 재현 절차는 유지합니다. 정리 이유와 범위는 [스타일 리뷰 검증](walk-style-review.md#검증-보조-스크립트-정리)에 기록했습니다.
