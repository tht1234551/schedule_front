# CLAUDE.md - 프로젝트 규칙

이 파일은 Claude와 같은 AI 어시스턴트가 프로젝트 컨텍스트를 빠르게 파악하기 위한 가이드입니다.

## 🛠 기술 요약
- **React 19 + Vite + TypeScript**
- **Tailwind CSS 4.0**
- **shadcn/ui + Radix UI**
- **Lucide React** (아이콘)

## 📁 주요 폴더 구조
- `/src/components/ui/` - 원자 단위 UI 컴포넌트 (shadcn)
- `/src/` - 비즈니스 로직 및 페이지 컴포넌트

## 📜 코딩 규칙
- 컴포넌트는 가급적 함수형 컴포넌트로 작성하고 화살표 함수를 사용합니다.
- 상태 관리는 `useState`와 전역 전용 Context API를 사용합니다.
- 스타일은 Tailwind CSS 클래스 위주로 작성하며, `cn` 유틸리티를 활용합니다.
- 모든 데이터 구조와 Props는 TypeScript 인터페이스로 명시합니다.

## 🚀 유용한 명령어
- 개발 서버 실행: `npm run dev`
- 빌드: `npm run build`
- 린트 체크: `npm run lint`
