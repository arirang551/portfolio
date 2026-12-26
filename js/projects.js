// GitHub API 호출과 Projects 섹션 렌더링

const ALL_FILTER = '전체';
const projectGrid = document.querySelector('#project-grid');
const projectStatus = document.querySelector('#project-status');
const projectFilters = document.querySelector('#project-filters');

// API에서 받은 글자를 innerHTML에 넣기 전에 특수문자를 바꿔 HTML로 해석되지 않게 한다.
const escapeHtml = (value) => {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
};

// ---------- 데이터 가져오기 ----------

const getHttpErrorMessage = (status) => {
  if (status === 403 || status === 429) return 'GitHub 요청 한도를 넘었습니다. 잠시 후 다시 시도해 주세요.';
  if (status === 404) return 'GitHub 사용자를 찾을 수 없습니다. js/config.js의 아이디를 확인해 주세요.';
  return `GitHub 서버가 오류를 보냈습니다. (${status})`;
};

const fetchRepositories = async () => {
  const url = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`;
  let response;

  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new Error('네트워크 연결을 확인한 뒤 다시 시도해 주세요.');
  }

  // fetch는 403, 404에서도 실패로 처리되지 않으므로 직접 확인해야 한다.
  if (!response.ok) throw new Error(getHttpErrorMessage(response.status));
  return response.json();
};

const loadProjects = async () => {
  if (state.projects.status === 'loading') return;
  setState({ projects: { status: 'loading', items: [], errorMessage: '' }, filter: ALL_FILTER });

  try {
    const repositories = await fetchRepositories();
    const items = repositories.filter(({ fork }) => !fork); // 직접 만든 저장소만
    setState({ projects: { status: 'success', items, errorMessage: '' } });
  } catch (error) {
    setState({ projects: { status: 'error', items: [], errorMessage: error.message } });
  }
};

// ---------- HTML 만들기 ----------

const createCard = ({ name, description, language, stargazers_count: stars, updated_at: updatedAt, html_url: url, homepage }) => {
  const hasDemo = /^https?:\/\//.test(homepage ?? '');
  const updatedDate = new Date(updatedAt).toLocaleDateString('ko-KR');

  return `
    <article class="project-card">
      <h3>${escapeHtml(name)}</h3>
      <p class="project-description">${escapeHtml(description ?? '설명이 없는 저장소입니다.')}</p>
      <p class="project-meta">
        ${language ? `<span>${escapeHtml(language)}</span>` : ''}
        <span>별 ${stars}개</span>
        <span>${updatedDate} 업데이트</span>
      </p>
      <p class="project-links">
        <a class="project-repo-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(name)} 코드 보기">코드 보기</a>
        ${hasDemo ? `<a href="${escapeHtml(homepage)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(name)} 사이트 보기">사이트 보기</a>` : ''}
      </p>
    </article>`;
};

const createStatus = ({ status, items, errorMessage }) => {
  if (status === 'loading') {
    return `
      <div class="status-box">
        <div class="spinner"></div>
        <p>로딩 중...</p>
      </div>`;
  }
  if (status === 'error') {
    return `
      <div class="status-box">
        <p class="status-title">프로젝트를 불러올 수 없습니다</p>
        <p class="status-detail">${escapeHtml(errorMessage)}</p>
        <button class="button button-primary" type="button" data-action="retry">다시 시도</button>
      </div>`;
  }
  if (status === 'success' && items.length === 0) {
    return '<div class="status-box"><p class="status-title">표시할 프로젝트가 없습니다</p></div>';
  }
  return '';
};

// ---------- 렌더링 ----------

const renderFilters = () => {
  const { projects, filter } = state;
  const languages = [...new Set(projects.items.map(({ language }) => language).filter(Boolean))];

  // 언어가 한 종류뿐이면 거를 것이 없으므로 버튼을 만들지 않는다.
  projectFilters.hidden = languages.length < 2;
  projectFilters.innerHTML = [ALL_FILTER, ...languages]
    .map((name) => `
      <button class="filter-button ${name === filter ? 'active' : ''}" type="button"
        data-filter="${escapeHtml(name)}" aria-pressed="${name === filter}">${escapeHtml(name)}</button>`)
    .join('');
};

const renderProjects = () => {
  const { projects, filter } = state;
  const visibleItems = projects.items.filter(({ language }) => filter === ALL_FILTER || language === filter);

  projectStatus.innerHTML = createStatus(projects);
  projectGrid.innerHTML = visibleItems.map(createCard).join('');
};

// ---------- 이벤트 ----------

// 버튼이 렌더링할 때마다 새로 만들어지므로, 사라지지 않는 부모에 이벤트를 건다. (이벤트 위임)
projectStatus.addEventListener('click', ({ target }) => {
  if (target.closest('[data-action="retry"]')) loadProjects();
});

projectFilters.addEventListener('click', ({ target }) => {
  const button = target.closest('[data-filter]');
  if (!button) return;
  const { filter } = button.dataset;
  setState({ filter });
  // 다시 그려진 버튼에 키보드 포커스를 돌려준다.
  [...projectFilters.children].find((item) => item.dataset.filter === filter)?.focus();
});

subscribe(['projects', 'filter'], renderFilters);
subscribe(['projects', 'filter'], renderProjects);

loadProjects();
