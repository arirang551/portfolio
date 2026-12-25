// 테마, 햄버거 메뉴, 스크롤, 등장 애니메이션, 상태 패널

const root = document.documentElement;
const header = document.querySelector('.site-header');
const navMenu = document.querySelector('#nav-menu');
const menuToggle = document.querySelector('#menu-toggle');
const themeToggle = document.querySelector('#theme-toggle');
const scrollTopButton = document.querySelector('#scroll-top');

root.classList.add('js');

// ---------- 다크 모드 ----------

// 저장소 접근이 막힌 브라우저에서도 사이트는 동작해야 하므로 try/catch로 감싼다.
const readSavedTheme = () => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
};

const saveTheme = (theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 저장하지 못해도 현재 화면의 테마 전환은 유지된다.
  }
};

// 저장된 값이 없으면 운영체제 설정을 따른다.
const getInitialTheme = () => {
  const savedTheme = readSavedTheme();
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const renderTheme = () => {
  const { theme } = state;
  root.dataset.theme = theme;
  themeToggle.setAttribute('aria-label', theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
};

themeToggle.addEventListener('click', () => {
  const theme = state.theme === 'dark' ? 'light' : 'dark';
  setState({ theme });
  saveTheme(theme);
});

// ---------- 햄버거 메뉴 ----------

const renderMenu = () => {
  const { isMenuOpen } = state;
  navMenu.classList.toggle('active', isMenuOpen);
  menuToggle.classList.toggle('active', isMenuOpen);
  menuToggle.setAttribute('aria-expanded', String(isMenuOpen));
  menuToggle.setAttribute('aria-label', isMenuOpen ? '메뉴 닫기' : '메뉴 열기');
};

menuToggle.addEventListener('click', () => {
  setState({ isMenuOpen: !state.isMenuOpen });
});

// 섹션으로 이동하면 메뉴를 닫는다. 부드러운 이동은 CSS scroll-behavior가 맡는다.
navMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setState({ isMenuOpen: false }));
});

document.addEventListener('keydown', ({ key }) => {
  if (key !== 'Escape' || !state.isMenuOpen) return;
  setState({ isMenuOpen: false });
  menuToggle.focus();
});

// ---------- 스크롤 ----------

const renderHeader = () => {
  header.classList.toggle('solid', state.isScrolled || state.isMenuOpen);
};

const renderScrollTopButton = () => {
  scrollTopButton.classList.toggle('visible', state.isTopButtonVisible);
};

const handleScroll = () => {
  setState({
    isScrolled: window.scrollY >= NAV_SCROLL_Y,
    isTopButtonVisible: window.scrollY >= TOP_BUTTON_SCROLL_Y,
  });
};

window.addEventListener('scroll', handleScroll, { passive: true });

scrollTopButton.addEventListener('click', () => {
  window.scrollTo({ top: 0 });
});

// ---------- 등장 애니메이션 ----------

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries
      .filter(({ isIntersecting }) => isIntersecting)
      .forEach(({ target }) => {
        target.classList.add('visible');
        revealObserver.unobserve(target); // 한 번만 실행
      });
  },
  { threshold: REVEAL_THRESHOLD },
);

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

// ---------- Hero의 상태 패널 ----------

const getFormLabel = ({ errors, isSuccess }) => {
  const errorCount = Object.values(errors).filter(Boolean).length;
  if (isSuccess) return '"success"';
  return errorCount > 0 ? `"error" (${errorCount})` : '"idle"';
};

const renderStatePanel = () => {
  const { theme, isMenuOpen, isScrolled, projects, form } = state;
  const labels = {
    theme: `"${theme}"`,
    menu: isMenuOpen ? '"open"' : '"closed"',
    nav: isScrolled ? '"scrolled"' : '"top"',
    projects: `"${projects.status}"`,
    form: getFormLabel(form),
  };

  Object.entries(labels).forEach(([key, label]) => {
    const view = document.querySelector(`[data-state-view="${key}"]`);
    if (view.textContent === label) return;
    view.textContent = label;
    view.classList.remove('changed');
    void view.offsetWidth; // 같은 애니메이션을 처음부터 다시 재생시킨다
    view.classList.add('changed');
  });
};

// ---------- 상태와 화면 연결 ----------

subscribe(['theme'], renderTheme);
subscribe(['isMenuOpen'], renderMenu);
subscribe(['isMenuOpen', 'isScrolled'], renderHeader);
subscribe(['isTopButtonVisible'], renderScrollTopButton);
subscribe(['theme', 'isMenuOpen', 'isScrolled', 'projects', 'form'], renderStatePanel);

setState({ theme: getInitialTheme() });
handleScroll(); // 스크롤된 채로 새로고침한 경우를 반영
renderTheme();
renderStatePanel();

document.querySelectorAll('[data-github-link]').forEach((link) => {
  link.href = `https://github.com/${GITHUB_USERNAME}`;
});
