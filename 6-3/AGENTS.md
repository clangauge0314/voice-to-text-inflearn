# AGENTS.md

음성·영상 업로드 → WhisperX 전사 → 메모 편집·AI 단어 노트·멤버십 결제를 제공하는 **voice-to-text** 풀스택 SPA.

## Tech Stack

| Layer | Stack |
|-------|-------|
| Frontend | Vite 8, React 19, TypeScript, React Router 7, Zustand, Tailwind v4, framer-motion, recharts, sonner |
| Backend | Node.js (ESM), Express 4, Mongoose, JWT, multer, Cloudinary |
| External | MongoDB Atlas, WhisperX API, Google Gemini, PortOne V2, Cloudinary |

**사용하지 않음:** Next.js, App Router, RSC, Shadcn, Radix, `@/` path alias

## Repository Layout

```
frontend/          Vite SPA (port 1000)
  src/
    pages/         *Page.tsx
    layouts/       MainLayout, AdminLayout
    components/    feature별 PascalCase 폴더
    hooks/         use*.ts
    stores/        *Store.ts (Zustand)
    lib/           api.ts (유저), adminApi.ts (관리자)
backend/           Express API (port 1001)
  src/
    routes/        /api/* 라우트
    models/        User, Admin, Memo, Upload, Transcript, Payment
    middleware/    adminAuth, ipWhitelist
    utils/         adminStats, clientIp
  scripts/         create-admin.js
.cursor/rules/     Cursor 전용 상세 규칙 (*.mdc)
```

## Dev Commands

프론트·백엔드를 **각각 별도 터미널**에서 실행한다.

```bash
# Backend (backend/)
npm install
npm run dev              # http://localhost:1001, --watch

# Frontend (frontend/)
npm install
npm run dev              # http://localhost:1000, /api → 1001 proxy

# Frontend quality
npm run lint
npm run build

# Admin 계정 생성 (backend/, MongoDB 연결 필요)
npm run create-admin -- --email admin@example.com --password secret123 --name "관리자"
```

헬스체크: `GET http://localhost:1001/api/health`

## Architecture

### API Routes

| Prefix | Purpose |
|--------|---------|
| `/api/auth` | 일반 유저 회원가입·로그인·me |
| `/api/admin` | 관리자 IP 검사, auth, stats |
| `/api/memos` | 메모 CRUD |
| `/api/uploads` | 오디오/비디오 업로드 (Cloudinary) |
| `/api/transcripts` | 전사 요청·조회 |
| `/api/usage` | 크레딧·플랜 사용량 |
| `/api/payments` | PortOne 결제 |

### Frontend Routes

| Path | Layout | Notes |
|------|--------|-------|
| `/` | MainLayout | Home |
| `/membership` | MainLayout | 크레딧 패키지 |
| `/memo/:id` | MainLayout | 메모·전사·웨이브폼 |
| `/payment/complete` | MainLayout | 결제 완료 |
| `/admin/login` | AdminLayout | 관리자 로그인 |
| `/admin` | AdminLayout + AdminProtectedRoute | 대시보드 |

### Auth Model (중요)

- **User**와 **Admin**은 **별도 컬렉션** (`users`, `admins`)
- 관리자 이메일로 일반 `/api/auth/register|login` 시 **403 차단**
- JWT payload: 유저 `{ userId }`, 관리자 `{ adminId, type: 'admin' }`
- 프론트 API: `lib/api.ts` (유저), `lib/adminApi.ts` (관리자)

### Admin IP Whitelist

- `ADMIN_ALLOWED_IPS` — 쉼표 구분 IP (기본 `127.0.0.1,::1`)
- `ADMIN_IP_CHECK=false` — IP 검사 비활성 (로컬 테스트용, **`.env`에 설정**, `.env.example`만 수정하면 적용 안 됨)
- `/api/admin/access-check` — 허용 여부 + `clientIp` 확인

## Environment Variables

`backend/.env` (템플릿: `backend/.env.example`)

| Variable | Purpose |
|----------|---------|
| `PORT` | 백엔드 포트 (기본 1001) |
| `CORS_ORIGIN` | 프론트 origin (기본 http://localhost:1000) |
| `MONGODB_URI` | MongoDB Atlas |
| `JWT_SECRET` | JWT 서명 |
| `CLOUDINARY_*` | 미디어 저장 |
| `WHISPERX_API_URL` | 전사 서버 |
| `GOOGLE_AI_API_KEY`, `GEMINI_MODEL` | AI 단어 노트 |
| `PORTONE_*` | 결제 (V2 API Secret) |
| `FRONTEND_URL` | 결제 리다이렉트 |
| `ADMIN_ALLOWED_IPS` | 관리자 IP 화이트리스트 |
| `ADMIN_IP_CHECK` | `false`면 IP 검사 off |

**`.env`, API 키, JWT secret 커밋 금지.**

## Code Conventions

### Cursor Rules (상세)

프론트엔드 작업 시 `.cursor/rules/` 참고:

- `frontend-workflow.mdc` — 작업 절차, TypeScript, 네이밍, 금지사항
- `frontend-react-structure.mdc` — 폴더, export, import, 라우팅
- `frontend-state-api.mdc` — Zustand, API, 에러 처리
- `frontend-ui-tailwind.mdc` — Tailwind, 다크모드, admin 차트

백엔드 작업 시 `.cursor/rules/` 참고:

- `backend-workflow.mdc` — 범위 통제, 구현 순서, 검증
- `backend-express-structure.mdc` — app/index/config/routes 구조와 미들웨어 순서
- `backend-api-error-auth.mdc` — 에러 응답 형식, 인증/관리자 보안 규칙

### 핵심 요약

**Frontend**
- 페이지·컴포넌트: `default export` / hooks·stores·lib: `named export`
- Zustand: selector 구독 (`useStore(s => s.field)`), 서버 데이터 persist 금지
- UI·에러·toast: **한국어**
- Tailwind light/dark **쌍** 작성 (`bg-white dark:bg-black`)
- `React.FC`, `@/` alias, `.tsx` import 확장자 금지

**Backend**
- ESM (`import`/`export`), Express 라우트는 `routes/` 하위
- API 에러 응답: `{ error: '한국어 메시지' }`
- 새 admin 기능은 `routes/admin/`, IP·`adminAuthMiddleware` 적용

### 백엔드 재구현 가이드

- 시작은 `config/env.js`, `config/db.js`, `app.js`, `index.js` 골격부터 맞춘다
- `/api/health` 응답과 DB 연결 상태를 먼저 검증한다
- 라우터는 `routes/index.js`를 허브로 두고 도메인별 라우트로 분리한다
- 관리자 기능은 `routes/admin/` 하위에 두고 IP 검사 + 관리자 인증을 함께 적용한다
- 백엔드 작업 중 프론트 코드 수정은 요청이 있을 때만 진행한다

## Agent Constraints

1. **포트 1000·1001** — 사용자 dev 서버가 이미 띄워져 있을 수 있음. 임의로 같은 포트에 테스트 서버 실행하지 말 것.
2. **최소 diff** — 요청 범위 밖 리팩터·의존성 추가·파일 이동 금지.
3. **DB reset 후** — admin·유저·테스트 결제 데이터 재생성 필요 (`create-admin`, 회원가입).
4. **결제 테스트** — PortOne sandbox 키·`FRONTEND_URL` 일치 확인.

## Common Tasks

| Task | Where |
|------|-------|
| 유저 API 타입 추가 | `frontend/src/lib/api.ts` |
| 관리자 API·통계 | `frontend/src/lib/adminApi.ts`, `backend/src/utils/adminStats.js` |
| 관리자 대시보드 UI | `frontend/src/components/admin/dashboard/` |
| 크레딧 패키지 ID | `CreditPackId` — `lib/api.ts` 단일 소스 |
| 관리자 생성 | `backend/scripts/create-admin.js` |

## Testing Checklist (manual)

- [ ] `GET /api/health` → `status: ok`, `db: connected`
- [ ] 유저 회원가입·로그인·메모 CRUD
- [ ] `/admin/login` → IP 허용 시 대시보드 KPI·차트 로드
- [ ] IP 차단 시 `AdminBlockedPage` + `clientIp` 표시
- [ ] `npm run lint` / `npm run build` (frontend) 통과
