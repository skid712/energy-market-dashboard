# 전력·LNG 시장지표 대시보드

Supabase와 Vercel을 배우기 위한 스터디 프로젝트입니다.
SMP, 천연가스 가격, 환율 같은 **공개 시장지표**를 매일 모아 한 화면에 보여 줍니다.

- 기술 스택: Next.js (App Router, TypeScript), Tailwind CSS, Supabase, Vercel
- 회사 내부 데이터는 쓰지 않습니다. 공개 API 데이터만 씁니다.

## 로드맵

| 주차 | 만드는 것 | 배우는 것 | 상태 |
|---|---|---|---|
| 1주차 | Next.js 기본 페이지를 Vercel에 배포 | Git 연동 자동 배포, Preview URL | 완료 |
| 2주차 | 지표 테이블 + 수동 입력 데이터로 차트 | Supabase Postgres, 테이블 설계, SDK | 완료 |
| 3주차 | 매일 API를 불러 DB에 저장 | Vercel Cron, 환경변수·비밀키 관리 | 진행 중 |
| 4주차 | 로그인 후 내 관심지표·알림 기준 저장 | Supabase Auth, RLS | |
| 심화 | 변동 AI 요약, 기준 초과 시 메일 알림 | Edge Function, 외부 AI API | |

## 로컬에서 실행

Node.js 20 이상이 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

Supabase에 연결하려면 `.env.example`을 `.env.local`로 복사해 값을 채웁니다.
값이 없으면 샘플 데이터로 화면이 뜹니다. 화면 맨 아래 `데이터:` 표시로 어느 쪽인지 알 수 있습니다.

## 폴더 구조

```
app/
  layout.tsx            모든 페이지를 감싸는 틀 (제목, 폰트, 언어)
  page.tsx              첫 화면 (지표 카드)
  globals.css           전역 스타일 (Tailwind, 그래프 색)
app/api/cron/collect/
  route.ts              매일 실행되는 수집 작업 (Vercel Cron이 호출)
components/
  indicator-chart.tsx   지표별 선 그래프 (마우스·키보드로 값 확인, 표로 보기)
lib/
  supabase.ts           Supabase 클라이언트 (공개 키, 읽기용)
  supabase-admin.ts     Supabase 관리자 클라이언트 (secret 키, 서버에서 쓰기용)
  collectors/           지표별 외부 API 수집 코드 (EIA, Frankfurter …)
  indicators.ts         Supabase에서 지표와 최근 30일 값을 읽어 오기 (1분 캐시)
  sample-indicators.ts  Supabase 연결 전에 쓰는 샘플 값
  types.ts              데이터 모양(타입) 정의
supabase/
  migrations/           테이블·RLS 정책을 만드는 SQL
  seed.sql              연습용 샘플 데이터 SQL (2주차 전용)
vercel.json             Cron 일정 (매일 07시 KST)
```

## 1주차: Vercel 배포

### 1. GitHub에 올리기
이 폴더를 GitHub 저장소에 push 합니다.

### 2. Vercel에 연결하기
1. https://vercel.com 에 GitHub 계정으로 로그인합니다.
2. **Add New → Project**를 누릅니다.
3. 저장소 목록에서 이 저장소의 **Import**를 누릅니다. 목록에 없으면 GitHub 앱 권한에서 이 저장소를 허용합니다.
4. Framework Preset이 **Next.js**로 잡혔는지 확인하고 **Deploy**를 누릅니다. 다른 설정은 건드리지 않아도 됩니다.
5. 1~2분 뒤 `https://<프로젝트명>.vercel.app` 주소가 생깁니다.

### 3. 확인할 것
- **Production 배포:** 화면 맨 아래에 `배포 환경: production`과 커밋 번호가 보이면 성공입니다. 로컬에서는 `local`로 보입니다.
- **자동 배포:** `main` 브랜치에 push 하면 Vercel이 알아서 다시 배포합니다.
- **Preview 배포:** 다른 브랜치를 만들어 push 하면 그 브랜치만의 미리보기 주소가 따로 생기고, 화면 아래에 `배포 환경: preview`가 보입니다. 운영 화면을 건드리지 않고 변경을 확인하는 방법입니다.

### 1주차 실습 과제
1. `app/page.tsx`의 부제목 문구를 바꿔 `main`에 push 하고, 운영 주소에 반영되는지 확인하기
2. `week1-preview` 브랜치를 만들어 카드 하나를 추가하고 push 한 뒤, Preview 주소와 운영 주소를 비교하기
3. Vercel 대시보드의 **Deployments** 탭에서 이전 배포로 되돌리는 **Instant Rollback** 눌러 보기

## 2주차: Supabase 연결

### 테이블 구조

```
indicators (지표 목록)               indicator_values (날짜별 값)
───────────────────────             ──────────────────────────────
code        PK  ◀──────────────┐    id              PK
name                           └──  indicator_code  FK → indicators.code
unit                                observed_on     (지표+날짜는 한 번만)
source                              value
sort_order
```

지표 정보(이름·단위)와 날짜별 값을 나눈 이유: 이름을 바꿀 때 한 곳만 고치면 되고, 값 테이블은 숫자만 계속 쌓이기 때문입니다.

**RLS 정책:** 두 테이블 모두 누구나 **조회만** 할 수 있습니다. 쓰기 정책은 일부러 만들지 않았습니다. 지금은 SQL Editor(관리자 권한)로 넣고, 3주차에는 서버에서 비밀키로 넣습니다.

### 1. Supabase 프로젝트 만들기
1. https://supabase.com 에서 **New project**를 누릅니다.
2. 이름은 `energy-market-dashboard`, Region은 **Northeast Asia (Seoul)**을 고릅니다.
3. Database Password는 비밀번호 관리자에 저장해 둡니다. 이 프로젝트 코드에서는 쓰지 않습니다.

### 2. 테이블과 샘플 데이터 만들기
1. 왼쪽 메뉴의 **SQL Editor**를 엽니다.
2. `supabase/migrations/20261220000000_create_indicators.sql` 내용을 붙여 넣고 **Run**을 누릅니다.
3. 새 쿼리 창에 `supabase/seed.sql` 내용을 붙여 넣고 **Run**을 누릅니다.
4. **Table Editor**에서 두 테이블에 데이터가 들어갔는지, RLS 경고 표시가 없는지 확인합니다.

### 3. 접속 정보를 Vercel에 넣기
1. Supabase 상단의 **Connect** 버튼(또는 Project Settings → API Keys)에서 두 값을 확인합니다.
   - Project URL: `https://<프로젝트-ID>.supabase.co`
   - **Publishable key**: `sb_publishable_...` (예전 화면에서는 `anon` key)
2. Vercel 프로젝트 → **Settings → Environment Variables**에 아래 두 개를 추가합니다. Environments는 Production, Preview, Development를 모두 체크합니다.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. 환경변수는 **다음 배포부터** 적용됩니다. **Deployments** 탭에서 최신 배포의 `⋯` → **Redeploy**를 누릅니다.
4. 화면 맨 아래가 `데이터: supabase`로 바뀌면 성공입니다.

> **주의:** `secret` 키(예전 `service_role` 키)는 RLS를 무시하는 관리자 키입니다. 절대 `NEXT_PUBLIC_`으로 시작하는 변수에 넣지 마세요. 2주차에서는 쓰지 않습니다.

### 2주차 실습 과제
1. SQL Editor에서 오늘 SMP 값을 130으로 바꾸고, 1분쯤 뒤 새로고침해서 카드와 그래프에 반영되는지 확인하기
   ```sql
   insert into public.indicator_values (indicator_code, observed_on, value)
   values ('SMP_LAND', current_date, 130)
   on conflict (indicator_code, observed_on) do update set value = excluded.value;
   ```
2. `indicators`에 새 지표(예: `JKM`)를 추가하고 값을 몇 개 넣어서, 카드가 자동으로 하나 늘어나는지 확인하기
3. RLS 확인: Supabase의 **Authentication → Policies** 화면에서 두 테이블에 SELECT 정책만 있는 것을 확인하고, 그래서 웹사이트(Publishable key)로는 조회만 되고 값을 넣거나 지울 수 없다는 것 이해하기

## 3주차: 실제 데이터 자동 수집

### 동작 방식

```
매일 07시대(KST) Vercel Cron
  → GET /api/cron/collect  (Authorization: Bearer <CRON_SECRET>)
    → 지표별 수집기가 공개 API 호출 (최근 30일)
    → Supabase에 upsert (secret 키 사용, 서버에서만)
    → 화면 캐시 비우기 (revalidateTag)
```

| 지표 | 출처 | API 키 |
|---|---|---|
| Henry Hub 천연가스 | FRED API (시리즈 `DHHNGSP`, 원자료는 미국 EIA 현물가격) | `FRED_API_KEY` |
| 원/달러 환율 | Frankfurter API (중앙은행 기준환율 종합) | 필요 없음 |
| SMP 육지 (일평균) | 공공데이터포털: 한국전력거래소_계통한계가격 및 수요예측(하루전 발전계획용). 육지 24시간 평균, 하루전 계획이라 내일 값까지 들어옴 | `DATA_GO_KR_API_KEY` |

- **매번 최근 30일을 다시 가져와 덮어씁니다.** 하루 실행이 빠져도 다음 날 자동으로 채워집니다.
- **지표 하나가 실패해도 나머지는 저장됩니다.** 결과는 Vercel 로그와 응답 JSON에 지표별로 남습니다.
- 모든 서버 함수는 **서울 리전(`icn1`)**에서 실행합니다 (`vercel.json`의 `regions`). 공공데이터포털은 해외 서버에서 접속이 느리거나 막힐 수 있기 때문입니다.
- EIA API는 서울 리전 서버의 요청을 `Access Denied`로 차단해서, 같은 EIA 데이터를 제공하는 FRED로 가져옵니다. 무료 플랜은 리전을 하나만 쓸 수 있어서, 공공데이터포털(국내 접속 필요)에 맞춰 서울을 고르고 해외 API는 차단하지 않는 곳을 쓰는 방식입니다.
- 공공데이터포털 개발계정은 **하루 100회** 호출 제한이 있습니다. 수집 한 번에 최대 2회 호출합니다.
- Cron 일정은 **UTC 기준**입니다. `0 22 * * *` = 매일 22:00 UTC = 07:00 KST. Hobby 플랜은 지정한 시각의 1시간 안에서 실행됩니다.

### 1. 연습용 값 지우기
SQL Editor에서 `supabase/migrations/` 폴더의 `20261221…`로 시작하는 파일 3개의 **내용**을 순서대로 붙여 넣고 실행합니다.
2주차의 가짜 값을 지우고 출처 표기를 바꿉니다. **수집을 실행하기 전에** 해야 실제 값이 지워지지 않습니다.

### 2. Vercel 환경변수 추가 (서버 전용 비밀값)

| Key | 값 | 어디서 |
|---|---|---|
| `FRED_API_KEY` | FRED에서 받은 API 키 | fred.stlouisfed.org → My Account → API Keys |
| `DATA_GO_KR_API_KEY` | 공공데이터포털 **일반 인증키 (Decoding)** | 마이페이지 → 활용신청 현황 → 상세 |
| `SUPABASE_SECRET_KEY` | `sb_secret_…` | Supabase → Project Settings → API Keys → Secret keys |
| `CRON_SECRET` | 직접 만든 긴 무작위 문자열 (16자 이상) | 비밀번호 생성기 등 |

- 세 값 모두 **`NEXT_PUBLIC_`을 붙이지 않습니다.** 붙이면 브라우저 코드에 값이 들어가 누구나 볼 수 있게 됩니다.
- Environments는 **Production만** 선택하고, **Sensitive**를 켭니다. Cron은 Production에서만 실행되고, 비밀값은 필요한 곳에만 두는 것이 원칙입니다.
- 저장한 뒤 **Redeploy** 합니다.

### 3. 직접 한 번 실행해 보기
1. Vercel 프로젝트 → **Settings → Cron Jobs**에서 `/api/cron/collect` 옆의 **Run**을 누릅니다.
2. **Logs**에서 `[collect] 결과:` 줄을 찾아 지표별 `status`가 `ok`인지 확인합니다.
3. 사이트를 새로고침해서 Henry Hub와 환율 카드에 실제 값과 그래프가 보이는지 확인합니다.

### 3주차 실습 과제
1. 다음 날 아침, 사이트의 기준일이 하루 늘었는지 확인하기 (자동 실행 확인)
2. 브라우저에서 `/api/cron/collect`를 직접 열어 보고 `Unauthorized`가 나오는 이유 이해하기
3. Vercel Logs에서 Cron 실행 기록 찾아보기
