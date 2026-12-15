# 나를 소개하는 웹페이지 처음부터 만들기 (Portfolio)

순수 HTML5, CSS3, Vanilla JavaScript(ES6+)만을 사용하여 구축한 반응형 개인 포트폴리오 웹사이트입니다.

- **배포 URL:** https://lds4717-cmd.github.io/web/
- **GitHub 저장소:** https://github.com/lds4717-cmd/web

## 1. 시맨틱 HTML 설계 기준 및 배치 이유
단순 `<div>` 중첩을 피하고 스크린 리더 접근성과 문서 구조 명확성을 높이기 위해 영역별 역할에 맞는 시맨틱 태그를 배치했습니다.
- `<header>` & `<nav>`: 페이지 최상단 고정 헤더 영역과 섹션 이동용 앵커 링크 내비게이션을 분리하여 탐색 구조를 명확히 했습니다.
- `<main>`: 문서의 핵심 본문 영역임을 명시하기 위해 Hero, About, Skills, Projects, Contact 섹션을 감쌌습니다.
- `<section>`: Hero, About, Skills, Projects, Contact처럼 주제별로 독립된 구획을 나누고 각각 고유한 `<h2>` 제목과 `id`를 부여했습니다.
- `<article>`: Skills 카드와 GitHub API로 생성되는 개별 Project 카드처럼 독립적으로 재사용 가능한 콘텐츠 단위에 사용했습니다.
- `<footer>`: 저작권 표기와 외부 GitHub 링크 등 페이지 하단 부가 정보를 분리했습니다.

## 2. CSS 아키텍처 (변수 관리 · 레이아웃 · 모바일 퍼스트 설계)
- **CSS Custom Properties (`:root` & `[data-theme="dark"]`):**
  - **색상 변수:** `--bg-color`, `--surface-color`, `--text-color`, `--primary-color` 등을 정의하여 다크 모드 전환 시 속성값만 교체되도록 구성했습니다.
  - **타이포그래피 & 간격 변수:** `--font-sans`, `--font-size-base`, `--font-size-title`, `--line-height-base`, `--spacing-md`를 별도 변수로 분리해 전체 컴포넌트에서 일관된 글꼴 크기와 여백을 재사용할 수 있도록 설계했습니다.
- **Flexbox vs CSS Grid 선택 기준:**
  - **Flexbox (`nav`, `hero__buttons`, `footer__content`):** 로고와 메뉴를 좌우 양 끝(`justify-content: space-between`)으로 정렬하거나 버튼을 한 줄(1차원)로 배치할 때 사용했습니다.
  - **CSS Grid (`skills__grid`, `projects__grid`):** 카드 목록을 화면 너비에 맞춰 행과 열(2차원)로 자동 줄바꿈 배치하기 위해 `repeat(auto-fit, minmax(260px, 1fr))`를 적용했습니다.
- **모바일 퍼스트(Mobile-First) 채택 이유와 장점:**
  - 작은 모바일 뷰포트의 단순한 1열 레이아웃과 핵심 콘텐츠를 기본 스타일로 먼저 정의한 뒤, `@media (min-width: 768px)` 및 `1024px` 미디어 쿼리로 태블릿·데스크톱 다열 그리드를 점진적으로 확장(Progressive Enhancement)했습니다.
  - 모바일 환경에서 불필요한 데스크톱 레이아웃 덮어쓰기(CSS Override)를 줄여 코드 유지보수성을 높이고 초기 렌더링 성능을 최적화할 수 있습니다.

## 3. JavaScript 이벤트 설계 및 상태 관리 패턴
- **`addEventListener` 및 이벤트 위임(Event Delegation) 구조:**
  - HTML 마크업에 인라인 `onclick` 속성을 배제하고 JS에서 `addEventListener`로 이벤트를 분리 등록해 구조와 동작의 결합도를 낮췄습니다.
  - 공통 상위 부모 요소인 `#nav-menu`와 `#projects-status`에 단 하나의 리스너를 등록하고 `event.target.closest()`로 하위 대상을 판별하는 **이벤트 위임**을 적용했습니다. 이를 통해 메뉴 항목 개수 증가나 API 에러 시 동적으로 재생성되는 `#retry-btn`에 대해 매번 리스너를 재등록하는 메모리 낭비와 중복 바인딩을 방지했습니다.
- **중앙 집중식 `STATE` 객체 패턴:**
  - `STATE` 객체(`theme`, `isMenuOpen`, `repos`, `isLoading`, `error`)에 애플리케이션 상태를 하나로 묶어 관리하고, 상태 변경 후 전용 렌더링 함수(`renderTheme`, `renderMenu`, `renderProjects`)만 호출하도록 단일 방향 데이터 흐름을 구현했습니다.
  - **GitHub API 데이터 가공 파이프라인:** `fetch`로 받아온 저장소 배열에서 `.filter((repo) => !repo.fork)`로 원본 저장소만 1차 선별한 뒤, `.map(...)`으로 HTML 카드 마크업을 생성해 관심사를 분리했습니다.

## 4. 주요 구현 기능 및 기준값
- **반응형 내비게이션 & 햄버거 메뉴:** `768px` 미만 모바일 화면에서 `☰` 버튼 토글(`classList.toggle('active')`) 동작
- **스크롤 인터랙션:**
  - `60px` 이상 스크롤 시 헤더 배경 스타일 변경
  - `300px` 이상 스크롤 시 맨 위로 이동(Scroll Top) 버튼 노출
  - `IntersectionObserver` (`threshold: 0.2`)를 활용한 섹션 페이드인 애니메이션
- **다크 모드 상태 유지:** 테마 전환 시 `localStorage`에 설정을 저장하여 새로고침 후에도 유지
- **Contact 폼 유효성 검증:** 이름·이메일·메시지 필수 입력 및 이메일 정규식 실시간/제출 검증

## 5. 실행 화면 스크린샷
### 데스크톱 화면
![데스크톱 화면](./desktop.png)

### 다크 모드 화면
![다크 모드 화면](./darkmode.png)

### 모바일 화면 (햄버거 메뉴)
![모바일 화면](./mobile.png)
