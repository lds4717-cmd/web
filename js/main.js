const GITHUB_USERNAME = "lds4717-cmd";

// 중앙 집중식 애플리케이션 상태(STATE) 객체
const STATE = {
  theme: localStorage.getItem("theme") || "light",
  isMenuOpen: false,
  repos: [],
  isLoading: false,
  error: null,
};

// 1. 다크 모드 상태 관리 및 렌더링
const themeToggleBtn = document.querySelector("#theme-toggle");
const rootElement = document.documentElement;

const renderTheme = () => {
  if (STATE.theme === "dark") {
    rootElement.setAttribute("data-theme", "dark");
    themeToggleBtn.textContent = "☀️";
  } else {
    rootElement.removeAttribute("data-theme");
    themeToggleBtn.textContent = "🌙";
  }
};

const setTheme = (nextTheme) => {
  STATE.theme = nextTheme;
  localStorage.setItem("theme", STATE.theme);
  renderTheme();
};

renderTheme();

themeToggleBtn.addEventListener("click", () => {
  setTheme(STATE.theme === "dark" ? "light" : "dark");
});

// 2. 모바일 햄버거 메뉴 상태 및 이벤트 위임(Event Delegation)
const navToggleBtn = document.querySelector("#nav-toggle");
const navMenu = document.querySelector("#nav-menu");

const renderMenu = () => {
  navMenu.classList.toggle("active", STATE.isMenuOpen);
};

navToggleBtn.addEventListener("click", () => {
  STATE.isMenuOpen = !STATE.isMenuOpen;
  renderMenu();
});

// 상위 부모 요소(#nav-menu)에 이벤트를 위임하여 하위 .nav__link 클릭 일괄 처리
navMenu.addEventListener("click", (event) => {
  if (event.target.closest(".nav__link")) {
    STATE.isMenuOpen = false;
    renderMenu();
  }
});

// 3. 스크롤 이벤트 (60px 네비게이션 스타일 변경 / 300px Scroll Top 버튼)
const header = document.querySelector("#header");
const scrollTopBtn = document.querySelector("#scroll-top");

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY >= 60);
  scrollTopBtn.classList.toggle("visible", window.scrollY >= 300);
});

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// 4. Intersection Observer 스크롤 애니메이션 (threshold: 0.2)
const fadeElements = document.querySelectorAll(".fade-in");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.2 }
);

fadeElements.forEach((el) => observer.observe(el));

// 5. GitHub API 연동 (이벤트 위임 + filter 선별 + map 렌더링 + STATE 기반 UI 업데이트)
const projectsStatus = document.querySelector("#projects-status");
const projectsGrid = document.querySelector("#projects-grid");

// 상위 컨테이너(#projects-status)에 이벤트를 위임하여 동적 생성되는 #retry-btn 클릭 처리
projectsStatus.addEventListener("click", (event) => {
  if (event.target.closest("#retry-btn")) {
    fetchGitHubRepos();
  }
});

const renderProjects = () => {
  if (STATE.isLoading) {
    projectsStatus.innerHTML = `<p>프로젝트를 불러오는 중...</p>`;
    projectsGrid.innerHTML = "";
    return;
  }

  if (STATE.error) {
    projectsStatus.innerHTML = `
      <p>프로젝트를 불러올 수 없습니다. (${STATE.error})</p>
      <button type="button" id="retry-btn" class="btn btn--outline">다시 시도</button>
    `;
    projectsGrid.innerHTML = "";
    return;
  }

  // filter: 포크(fork)되지 않은 원본 저장소만 선별
  const filteredRepos = STATE.repos.filter((repo) => !repo.fork);

  if (filteredRepos.length === 0) {
    projectsStatus.innerHTML = `<p>표시할 프로젝트가 없습니다.</p>`;
    projectsGrid.innerHTML = "";
    return;
  }

  projectsStatus.innerHTML = "";
  // map: 선별된 저장소 배열을 HTML 카드 문자열로 변환
  projectsGrid.innerHTML = filteredRepos
    .map(({ name, description, stargazers_count, language, html_url }) => {
      return `
        <article class="project-card">
          <h3>${name}</h3>
          <p class="project-card__desc">${description || "설명이 등록되지 않은 저장소입니다."}</p>
          <div class="project-card__meta">
            <span>${language || "Code"}</span>
            <span>⭐ ${stargazers_count}</span>
          </div>
          <a href="${html_url}" target="_blank" rel="noopener noreferrer" class="project-card__link">
            GitHub 보기 →
          </a>
        </article>
      `;
    })
    .join("");
};

const fetchGitHubRepos = async () => {
  STATE.isLoading = true;
  STATE.error = null;
  renderProjects();

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=10`
    );

    if (!response.ok) {
      throw new Error(`HTTP 오류: ${response.status}`);
    }

    STATE.repos = await response.json();
  } catch (error) {
    STATE.error = error.message;
  } finally {
    STATE.isLoading = false;
    renderProjects();
  }
};

fetchGitHubRepos();

// 6. Contact 폼 개별 실시간 검증 및 제출 시 전체 유효성 검증
const contactForm = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const messageInput = document.querySelector("#message");

const nameError = document.querySelector("#name-error");
const emailError = document.querySelector("#email-error");
const messageError = document.querySelector("#message-error");
const formSuccess = document.querySelector("#form-success");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 개별 필드 검사 함수들
const validateName = () => {
  if (nameInput.value.trim() === "") {
    nameError.textContent = "이름을 입력해 주세요.";
    return false;
  }
  nameError.textContent = "";
  return true;
};

const validateEmail = () => {
  const value = emailInput.value.trim();
  if (value === "") {
    emailError.textContent = "이메일을 입력해 주세요.";
    return false;
  }
  if (!emailRegex.test(value)) {
    emailError.textContent = "올바른 이메일 형식이 아닙니다.";
    return false;
  }
  emailError.textContent = "";
  return true;
};

const validateMessage = () => {
  if (messageInput.value.trim() === "") {
    messageError.textContent = "메시지를 입력해 주세요.";
    return false;
  }
  messageError.textContent = "";
  return true;
};

// 제출 시 전체 검사 함수
const validateForm = () => {
  const isNameValid = validateName();
  const isEmailValid = validateEmail();
  const isMessageValid = validateMessage();
  return isNameValid && isEmailValid && isMessageValid;
};

// 각 칸에 입력할 때는 해당 칸만 검사
nameInput.addEventListener("input", () => {
  formSuccess.textContent = "";
  validateName();
});

emailInput.addEventListener("input", () => {
  formSuccess.textContent = "";
  validateEmail();
});

messageInput.addEventListener("input", () => {
  formSuccess.textContent = "";
  validateMessage();
});

// 전송 버튼 클릭 시에만 전체 검사
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (validateForm()) {
    formSuccess.textContent = "메시지가 성공적으로 전송되었습니다!";
    contactForm.reset();
  }
});
