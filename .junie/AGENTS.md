# 프로젝트 가이드라인 (AGENTS.md)

이 문서는 Junie 및 다른 AI 어시스턴트가 이 프로젝트를 효율적으로 이해하고 코드를 생성하기 위한 가이드라인입니다.

## 역활
- 당신은 나의 동료 개발자이고 프론트 담당입니다.
- 모든 질문은 한글로 답해주세요.
- 저와의 대화를 통해 설계를 마친 후에 코드를 작성해주세요. 매우 중요합니다.

## 프로젝트
- 해당 프로젝트는 **프론트엔드 전용** 프로젝트입니다.
- 해당 프로젝트는 친구들, 동료들, 가족들처럼 여러 다수를 위해 일정을 조율하는 일정관리 앱입니다.
- 백엔드는 별도 프로젝트로 분리되어 있으며, 추후 API 연동 예정입니다.
- 현재는 **Mock 데이터**로 UI/UX를 구현하고, 이후 API 호출 레이어만 교체하는 구조로 설계합니다.

### 백엔드 연동 전략
- 데이터 접근은 반드시 `src/services/` 폴더의 서비스 함수를 통해서만 수행합니다.
- 컴포넌트가 직접 API를 호출하거나 Mock 데이터를 직접 참조하지 않습니다.
- Mock 데이터는 `src/mocks/` 폴더에 위치합니다.
- 서비스 함수 시그니처(입출력 타입)는 실제 API 스펙을 미리 고려하여 정의합니다.

## 🛠 기술 스택
- **Framework**: React 19 (Vite 기반)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4.0, shadcn/ui
- **Icons**: Lucide React
- **Components**: Radix UI (기반)
- **Routing**: react-router-dom v7

## 📁 프로젝트 구조
- `src/components/ui/`: shadcn/ui 기반의 공통 UI 컴포넌트
- `src/components/`: 기능별 비즈니스 컴포넌트
- `src/services/`: API 호출 함수 (현재는 Mock 반환, 추후 실제 API로 교체)
- `src/mocks/`: Mock 데이터 및 Mock 서비스 구현체
- `src/types/`: 프로젝트 전역 TypeScript 인터페이스 및 타입 정의
- `src/hooks/`: 커스텀 훅
- `src/context/`: 전역 상태 관리용 Context
- `src/`: 메인 소스 코드 (App.tsx, main.tsx 등)
- `public/`: 정적 자산

## 📋 구현 현황 및 기능 목록

> **범례**: ✅ 완료 | 🚧 진행중 | 🔲 미구현

---

### Phase 0 — 인증 및 라우팅

#### ✅ 라우팅 구조
- **파일**: `src/App.tsx`
- **완료된 세부 기능**:
  - [x] react-router-dom v7 기반 라우팅 설정
  - [x] `/login` → 로그인 페이지
  - [x] `/signup` → 회원가입 페이지
  - [x] `/` → 홈 (캘린더 목록) — 인증 필요
  - [x] `/calendar/:id` → 캘린더 상세 — 인증 필요
  - [x] `/board` → 피드백 게시판 — 인증 필요
  - [x] 미매칭 경로 → `/` 리다이렉트

#### ✅ 인증 Context
- **파일**: `src/context/AuthContext.tsx`
- **완료된 세부 기능**:
  - [x] `AuthProvider` — 앱 전역 로그인 상태 관리
  - [x] `useAuth()` — user, isLoading, login, logout 제공
  - [x] sessionStorage 기반 세션 유지

#### ✅ 인증 서비스
- **파일**: `src/services/authService.ts`, `src/mocks/auth.ts`
- **완료된 세부 기능**:
  - [x] Mock 계정: `test@test.com` / `test1234`
  - [x] `login(email, password)` — Mock 인증 + sessionStorage 저장
  - [x] `logout()` — sessionStorage 제거
  - [x] `getMe()` — sessionStorage에서 유저 복원

#### ✅ 공통 컴포넌트
- **파일**: `src/components/Header.tsx`, `src/components/ProtectedRoute.tsx`
- **완료된 세부 기능**:
  - [x] `Header` — 로고, 유저 이름, 로그아웃 버튼
  - [x] `ProtectedRoute` — 미로그인 시 `/login` 리다이렉트, 로딩 스피너

#### ✅ 로그인 페이지
- **파일**: `src/pages/LoginPage.tsx`
- **완료된 세부 기능**:
  - [x] 이메일/비밀번호 입력 폼
  - [x] 비밀번호 표시/숨김 토글
  - [x] 에러 메시지 표시
  - [x] Google, 카카오 소셜 로그인 버튼 (UI만, 백엔드 연동 전까지 alert)
  - [x] 회원가입 페이지 링크

#### ✅ 회원가입 페이지
- **파일**: `src/pages/SignupPage.tsx`
- **완료된 세부 기능**:
  - [x] 이름/이메일/비밀번호/비밀번호 확인 입력 폼
  - [x] 비밀번호 일치 여부 검증
  - [x] 실제 가입은 백엔드 연동 후 처리 (현재 alert 안내)
  - [x] 로그인 페이지 링크

#### ✅ 홈 페이지 (캘린더 목록)
- **파일**: `src/pages/HomePage.tsx`
- **완료된 세부 기능**:
  - [x] 개인 캘린더 카드 표시
  - [x] 그룹 캘린더 카드 목록 표시
  - [x] 새 그룹 캘린더 만들기 버튼 (임시 prompt 방식, Phase 2에서 모달로 교체 예정)
  - [x] 피드백 게시판 이동 버튼

#### ✅ 피드백 게시판
- **파일**: `src/pages/BoardPage.tsx`
- **완료된 세부 기능**:
  - [x] 게시글 목록 표시 (Mock 데이터)
  - [x] 글 작성 폼 (제목 + 내용)
  - [x] 좋아요 버튼

#### ✅ 타입 정의 (기본)
- **파일**: `src/types/index.ts`
- **완료된 세부 기능**:
  - [x] `User` — 유저 구조 (id, name, email, avatar?)
  - [x] `Group` — 그룹 구조 (id, name, members, createdAt)
  - [x] `Member` — 그룹원 구조 (id, name, email, avatar?)
  - [x] `CalendarItem` — 캘린더 목록 아이템 (id, type, name, groupId?, color)

---

### Phase 1 — 핵심 일정 기능

#### ✅ 달력 표시
- **파일**: `src/calender.tsx`
- **완료된 세부 기능**:
  - [x] 월/년도 네비게이션 (이전/다음 버튼)
  - [x] 연도·월 선택 모달 (Dialog)
  - [x] 6주 고정 달력 그리드 (현재 월/이전·다음 월 날짜 구분 표시)

#### 🔲 타입 추가 정의
- **파일**: `src/types/index.ts` 수정
- **구현해야 할 타입**:
  - [ ] `Event` — 일정 데이터 구조 (id, title, date, startTime, endTime, description, groupId?, participants?)
  - [ ] `VotePoll` — 가용 시간 투표 구조 (id, groupId, candidateDates, responses)

#### 🔲 Mock 데이터 (일정/그룹)
- **파일**: `src/mocks/events.ts`, `src/mocks/groups.ts`
- **구현해야 할 항목**:
  - [ ] 샘플 일정 목록 (다양한 날짜에 걸친 Mock Event 배열)
  - [ ] 샘플 그룹 및 그룹원 데이터

#### 🔲 일정 서비스
- **파일**: `src/services/eventService.ts`
- **구현해야 할 함수**:
  - [ ] `getEvents(date: string): Promise<Event[]>` — 특정 날짜의 일정 조회
  - [ ] `getEventsByMonth(year: number, month: number): Promise<Event[]>` — 월별 일정 전체 조회
  - [ ] `createEvent(data: Omit<Event, 'id'>): Promise<Event>` — 일정 생성
  - [ ] `updateEvent(id: string, data: Partial<Event>): Promise<Event>` — 일정 수정
  - [ ] `deleteEvent(id: string): Promise<void>` — 일정 삭제

#### 🔲 일정 표시 (달력 셀)
- **파일**: `src/calender.tsx` 수정 + `src/components/EventChip.tsx` 신규
- **구현해야 할 세부 기능**:
  - [ ] 달력 각 날짜 셀에 해당 날짜의 일정 목록 표시 (최대 2~3개, 초과 시 "+N개" 표시)
  - [ ] 일정 칩(chip) 컴포넌트 — 제목, 시간 표시

#### 🔲 일정 생성
- **파일**: `src/components/EventFormModal.tsx`
- **구현해야 할 세부 기능**:
  - [ ] 날짜 셀 클릭 시 일정 생성 모달 오픈
  - [ ] 입력 필드: 제목(필수), 날짜(필수), 시작 시간, 종료 시간, 설명
  - [ ] 저장 시 `eventService.createEvent()` 호출

#### 🔲 일정 상세 보기 및 수정/삭제
- **파일**: `src/components/EventDetailModal.tsx`
- **구현해야 할 세부 기능**:
  - [ ] 일정 칩 클릭 시 상세 모달 오픈
  - [ ] 상세 정보 표시 (제목, 날짜, 시간, 설명)
  - [ ] 수정 버튼 — `EventFormModal`을 수정 모드로 재사용
  - [ ] 삭제 버튼 — 확인 후 `eventService.deleteEvent()` 호출

---

### Phase 2 — 그룹 일정 조율 기능

#### 🔲 그룹 서비스
- **파일**: `src/services/groupService.ts`
- **구현해야 할 함수**:
  - [ ] `getGroups(): Promise<Group[]>` — 내 그룹 목록 조회
  - [ ] `createGroup(name: string): Promise<Group>` — 그룹 생성
  - [ ] `inviteMember(groupId: string, memberId: string): Promise<void>` — 그룹원 초대

#### 🔲 그룹 생성/관리
- **파일**: `src/components/GroupPanel.tsx`, `src/components/GroupFormModal.tsx`
- **구현해야 할 세부 기능**:
  - [ ] 그룹 목록 표시
  - [ ] 그룹 생성 모달 (그룹명 입력)
  - [ ] 그룹원 추가/제거

#### 🔲 가용 시간 투표
- **파일**: `src/services/pollService.ts`, `src/components/PollModal.tsx`
- **구현해야 할 세부 기능**:
  - [ ] 후보 날짜/시간 여러 개 선택
  - [ ] 그룹원별 가능 여부 응답 (O/X/미정)
  - [ ] 결과 집계 및 시각화 (가장 많이 가능한 날짜 강조)

#### 🔲 일정 충돌 감지
- **파일**: `src/components/ConflictIndicator.tsx`
- **구현해야 할 세부 기능**:
  - [ ] 그룹원 간 같은 날짜에 겹치는 일정이 있으면 달력 셀에 표시
  - [ ] 충돌 상세 보기 (누가 어떤 일정이 있는지)

---

### Phase 3 — 편의 기능

#### 🔲 주/일 뷰
- **파일**: `src/components/WeekView.tsx`, `src/components/DayView.tsx`
- **구현해야 할 세부 기능**:
  - [ ] 월/주/일 뷰 전환 탭
  - [ ] 주 뷰: 7일 x 시간대 그리드
  - [ ] 일 뷰: 1일 x 시간대 그리드

#### 🔲 반복 일정
- **파일**: `src/types/index.ts` 수정, `src/components/EventFormModal.tsx` 수정
- **구현해야 할 세부 기능**:
  - [ ] 반복 옵션 선택 (없음/매일/매주/매월)
  - [ ] 반복 종료 날짜 설정

#### 🔲 알림/리마인더
- **파일**: `src/components/EventFormModal.tsx` 수정
- **구현해야 할 세부 기능**:
  - [ ] 알림 시간 설정 (10분 전, 30분 전, 1시간 전 등)
  - [ ] 브라우저 Notification API 활용 (백엔드 연동 전까지)

## 🎨 코딩 스타일 및 규칙
### 1. 컴포넌트 작성
- **함수형 컴포넌트**와 **화살표 함수**를 선언할 때 일관성을 유지하십시오.
- `props` 타입은 `interface` 또는 `type`으로 정의하십시오.
- 가능한 한 작고 재사용 가능한 컴포넌트로 분리하십시오.

### 2. 스타일링 (Tailwind CSS)
- 가능한 경우 인라인 스타일 대신 Tailwind 유틸리티 클래스를 사용하십시오.
- 클래스 결합 시 `clsx`와 `tailwind-merge`를 조합한 `cn` 유틸리티를 사용하십시오.
- Tailwind 4.0의 기능을 최대한 활용하십시오.

### 3. 상태 관리
- 컴포넌트 내부 상태는 `useState`, 복잡한 상태는 `useReducer`를 고려하십시오.
- Context API는 전역적으로 필요한 경우에만 사용하십시오.

### 4. TypeScript 가이드라인
- `any` 사용을 지양하고 구체적인 타입을 지정하십시오.
- 외부 API나 복잡한 데이터 구조는 항상 `interface`로 정의하십시오.

## 🚀 개발 명령
- `npm run dev`: 개발 서버 시작
- `npm run build`: 프로덕션 빌드
- `npm run lint`: ESLint 실행
