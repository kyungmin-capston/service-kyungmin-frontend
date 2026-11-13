# 산책 통합 테스트 재현 안내

이 문서는 운영 DB·S3·유료 LLM을 사용하지 않고 Windows에서 검증한 방법입니다. 별도 테스트 디렉터리에서 실행하고, 서비스 주소를 확인한 뒤 가상 데이터만 만드세요. Python 3, Java 21, Node.js 및 pnpm이 필요합니다.

## 1. 백엔드 준비
백엔드 저장소에서 `gradlew.bat bootJar -x test`를 실행합니다. 2026-11-13 검증 당시 백엔드는 로컬 dev 체크아웃(원격보다 3커밋 뒤)이었고 소스 변경 없이 사용했습니다. 재현 시 팀이 합의한 백엔드 커밋을 사용하세요.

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
첫 산책을 브라우저로 저장한 다음 아래를 `verify-multiroute.py`로 저장하고 실행합니다. 두 번째 경로는 API로 만든 fixture임을 테스트 결과에 명시하세요.

```python
import urllib.request,json
base='http://127.0.0.1:8081'
def call(path,data=None):
 req=urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,headers={'Content-Type':'application/json','Origin':'http://localhost:5173'})
 with urllib.request.urlopen(req,timeout=10) as r:return json.load(r) if r.status!=204 else None
w=call('/api/pet-walks',{'petId':1,'distance':120,'averageSpeed':4,'startAt':'2026-11-13T16:00:00.000','endAt':'2026-11-13T16:02:00.000'})
for lat,lng in [(37.5655,126.977),(37.566,126.977),(37.5665,126.977)]:call('/api/pet-walks/'+str(w['id'])+'/points',{'latitude':lat,'longitude':lng,'accuracy':10})
call('/api/ai/walk-report',{'walkId':w['id']})
for pet,expected in [(1,2),(2,1)]:
 walks=call('/api/pet-walks/pet/'+str(pet)); assert len(walks)==expected and all(x['petId']==pet for x in walks)
 summary=call('/api/pet-walks/pet/'+str(pet)+'/summary?year=2026&month=11')
 row=next(x for x in summary if x['walkDate']=='2026-11-13'); assert row['walkCount']==expected
 print('PASS H2 pet',pet,'walk count and daily summary',expected)
print('Second route seeded through API in H2 only; first walk created through browser UI')

```

기록 화면을 새로고침해 A의 다른 색 경로 2개·번호 1/2·시각순 범례·횟수 2를 확인합니다. B 전환 시 경로/횟수 1개만 남는지 확인합니다.

## 6. 종료와 정리
브라우저 테스트를 마치면 프론트·백엔드·로컬 S3 터미널에서 Ctrl+C로 프로세스를 종료합니다. 위 환경 변수는 해당 터미널에만 적용되므로 터미널도 닫습니다. h2-test.yml과 생성된 h2-fixture.json을 제거합니다. H2는 메모리 DB이므로 서버 종료로 테스트 데이터가 사라집니다. 추적 .env나 운영 설정 파일은 수정하지 않습니다.

## 검증의 한계
실제 GPS/실제 기기·Google 지도·유료 LLM·운영 DB 쓰기·브라우저 오류 주입은 별도 검증입니다. SDK 도메인 불일치나 CORS 거부를 코드 회귀로 단정하지 마세요. 가짜 AI도 source=AI로 표시될 수 있습니다. 산책 개별 시간 반올림과 백엔드 일별 초 절삭으로 약 1초 차이가 관찰됐으며 기준 협의가 필요합니다.
