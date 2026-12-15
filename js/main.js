const GITHUB_USERNAME = "lds4717-cmd";

// 1. 다크 모드 상태 관리 및 localStorage 연동
const themeToggleBtn = document.querySelector("#theme-toggle");
const rootElement = document.documentElement;

const applyTheme = (theme) => {
  if (theme === "dark") {
    rootElement.setAttribute("data-theme", "dark");
    themeToggleBtn.textContent = "☀️";
  } else {
    rootElement.removeAttribute("data-theme");
    themeToggleBtn.textContent = "🌙";
  }
};

const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

themeToggleBtn.addEventListener("click", () => {
  const isDark = rootElement.getAttribute("data-theme") === "dark";
  const nextTheme = isDark ? "light" : "dark";
  localStorage.setItem("theme", nextTheme);
  applyTheme(nextTheme);
});

// 2. 모바일 햄버거 메뉴 토글
const navToggleBtn = document.querySelector("#nav-toggle");
const navMenu = document.querySelector("#nav-menu");
const navLinks = document.querySelectorAll(".nav__link");

navToggleBtn.addEventListener("click", () => {
  navMenu.classList.toggle("active");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
  });
});

// 3. 스크롤 이벤트 (60px 네비게이션 스타일 변경 / 300px Scroll Top 버튼)
const header = document.querySelector("#header");
const scrollTopBtn = document.querySelector("#scroll-top");

window.addEventListener("scroll", () => {
  if (window.scrollY >= 60) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }

  if (window.scrollY >= 300) {
    scrollTopBtn.classList.add("visible");
  } else {
    scrollTopBtn.classList.remove("visible");
  }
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

// 5. GitHub API 연동 (로딩 / 성공 / 에러 / 빈 상태 UI)
const projectsStatus = document.querySelector("#projects-status");
const projectsGrid = document.querySelector("#projects-grid");

const fetchGitHubRepos = async () => {
  projectsStatus.innerHTML = `<p>프로젝트를 불러오는 중...</p>`;
  projectsGrid.innerHTML = "";

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`
    );

    if (!response.ok) {
      throw new Error(`HTTP 오류: ${response.status}`);
    }

    const repos = await response.json();

    if (repos.length === 0) {
      projectsStatus.innerHTML = `<p>표시할 프로젝트가 없습니다.</p>`;
      return;
    }

    projectsStatus.innerHTML = "";
    const cardsHTML = repos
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

    projectsGrid.innerHTML = cardsHTML;
  } catch (error) {
    projectsStatus.innerHTML = `
      <p>프로젝트를 불러올 수 없습니다. (${error.message})</p>
      <button type="button" id="retry-btn" class="btn btn--outline">다시 시도</button>
    `;
    const retryBtn = document.querySelector("#retry-btn");
    retryBtn.addEventListener("click", fetchGitHubRepos);
  }
};

fetchGitHubRepos();

// 6. Contact 폼 실시간 및 제출 유효성 검증
const contactForm = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const messageInput = document.querySelector("#message");

const nameError = document.querySelector("#name-error");
const emailError = document.querySelector("#email-error");
const messageError = document.querySelector("#message-error");
const formSuccess = document.querySelector("#form-success");

const validateForm = () => {
  let isValid = true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (nameInput.value.trim() === "") {
    nameError.textContent = "이름을 입력해 주세요.";
    isValid = false;
  } else {
    nameError.textContent = "";
  }

  if (emailInput.value.trim() === "") {
    emailError.textContent = "이메일을 입력해 주세요.";
    isValid = false;
  } else if (!emailRegex.test(emailInput.value.trim())) {
    emailError.textContent = "올바른 이메일 형식이 아닙니다.";
    isValid = false;
  } else {
    emailError.textContent = "";
  }

  if (messageInput.value.trim() === "") {
    messageError.textContent = "메시지를 입력해 주세요.";
    isValid = false;
  } else {
    messageError.textContent = "";
  }

  return isValid;
};

[nameInput, emailInput, messageInput].forEach((input) => {
  input.addEventListener("input", () => {
    formSuccess.textContent = "";
    validateForm();
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (validateForm()) {
    formSuccess.textContent = "메시지가 성공적으로 전송되었습니다!";
    contactForm.reset();
  }
});