# 전력·LNG 시장지표 대시보드

Supabase와 Vercel을 배우기 위한 스터디 프로젝트입니다.
SMP, 천연가스 가격, 환율 같은 **공개 시장지표**를 매일 모아 한 화면에 보여 줍니다.

- 기술 스택: Next.js (App Router, TypeScript), Tailwind CSS, Supabase, Vercel
- 회사 내부 데이터는 쓰지 않습니다. 공개 API 데이터만 씁니다.

## 로드맵

| 주차 | 만드는 것 | 배우는 것 | 상태 |
|---|---|---|---|
| 1주차 | Next.js 기본 페이지를 Vercel에 배포 | Git 연동 자동 배포, Preview URL | 진행 중 |
| 2주차 | 지표 테이블 + 수동 입력 데이터로 차트 | Supabase Postgres, 테이블 설계, SDK | |
| 3주차 | 매일 API를 불러 DB에 저장 | Vercel Cron, 환경변수·비밀키 관리 | |
| 4주차 | 로그인 후 내 관심지표·알림 기준 저장 | Supabase Auth, RLS | |
| 심화 | 변동 AI 요약, 기준 초과 시 메일 알림 | Edge Function, 외부 AI API | |

## 로컬에서 실행

Node.js 20 이상이 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

## 폴더 구조

```
app/
  layout.tsx            모든 페이지를 감싸는 틀 (제목, 폰트, 언어)
  page.tsx              첫 화면 (지표 카드)
  globals.css           전역 스타일 (Tailwind)
lib/
  sample-indicators.ts  1주차용 샘플 값. 2주차에 Supabase로 교체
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
