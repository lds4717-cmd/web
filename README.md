# 나를 소개하는 웹페이지 처음부터 만들기 (Portfolio)

순수 HTML5, CSS3, Vanilla JavaScript(ES6+)만을 사용하여 구축한 반응형 개인 포트폴리오 웹사이트입니다.

- **배포 URL:** https://lds4717-cmd.github.io/web/
- **GitHub 저장소:** https://github.com/lds4717-cmd/web

## 1. 사용 기술
- **Markup:** HTML5 (Semantic Tags: `header`, `nav`, `main`, `section`, `article`, `footer`)
- **Styling:** CSS3 (Custom Properties `:root` & `[data-theme="dark"]`, Flexbox, CSS Grid `auto-fit`/`minmax`, Mobile-First Media Queries)
- **Script:** Vanilla JavaScript ES6+ (`fetch`, `async/await`, `IntersectionObserver`, `localStorage`, DOM API)

## 2. 주요 구현 기능 및 기준값
- **반응형 내비게이션 & 햄버거 메뉴:** `768px` 미만 모바일 화면에서 `☰` 버튼 토글(`classList.toggle('active')`) 동작
- **스크롤 인터랙션:**
  - `60px` 이상 스크롤 시 헤더 배경 스타일 변경
  - `300px` 이상 스크롤 시 맨 위로 이동(Scroll Top) 버튼 노출
  - `IntersectionObserver` (`threshold: 0.2`)를 활용한 섹션 페이드인 애니메이션
- **다크 모드 상태 유지:** 테마 전환 시 `localStorage`에 설정을 저장하여 새로고침 후에도 유지
- **GitHub API 비동기 연동:** `lds4717-cmd` 계정의 저장소 목록을 불러와 로딩 / 성공 / 에러(재시도 버튼 포함) / 빈 상태 UI 렌더링
- **Contact 폼 유효성
