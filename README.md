# 유강렬 포트폴리오

외부 라이브러리 없이 HTML, CSS, JavaScript만으로 만든 반응형 포트폴리오 웹사이트입니다. "이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현하는 데 초점을 맞췄습니다.

- 배포 URL: https://arirang551.github.io/portfolio/

## 스크린샷

| 데스크톱 | 다크 모드 | 모바일 |
| --- | --- | --- |
| ![데스크톱 화면](images/screenshots/desktop.png) | ![다크 모드 화면](images/screenshots/dark.png) | ![모바일 화면](images/screenshots/mobile.png) |

## 사용 기술

- HTML5: 시맨틱 마크업
- CSS3: CSS 변수, Flexbox, Grid, 미디어 쿼리 (모바일 퍼스트, 768px / 1024px)
- JavaScript (ES6+): DOM, fetch, async/await, Intersection Observer, localStorage
- GitHub REST API, GitHub Pages, Google Fonts

## 폴더 구조

```
├── index.html
├── css/style.css
├── js/
│   ├── config.js     설정값 (GitHub 아이디, 스크롤 기준값)
│   ├── state.js      상태 객체, setState, subscribe
│   ├── ui.js         다크 모드, 메뉴, 스크롤, 등장 애니메이션
│   ├── projects.js   GitHub API 호출과 카드 렌더링
│   └── contact.js    폼 유효성 검사
└── images/
```

## 실행 방법

1. 다른 계정의 저장소를 보여주려면 `js/config.js`의 `GITHUB_USERNAME`을 바꿉니다.
2. VS Code에서 폴더를 열고 추천 확장 Live Server를 설치합니다.
3. `index.html`을 우클릭해 **Open with Live Server**를 선택합니다.

## 기준값

모두 `js/config.js`에서 바꿀 수 있습니다.

| 기능 | 기준값 |
| --- | --- |
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| 맨 위로 버튼 표시 | 스크롤 300px 이상 |
| 등장 애니메이션 threshold | 0.2 |

## 상태 → 렌더링 흐름

상태는 `state.js` 한곳에 있고 `setState()`로만 바꿉니다. 바뀐 상태를 구독한 함수만 다시 실행됩니다.

| 이벤트 | 바뀌는 상태 | 실행되는 렌더링 |
| --- | --- | --- |
| 테마 버튼 클릭 | `theme` | `renderTheme` |
| 햄버거 버튼 클릭 | `isMenuOpen` | `renderMenu`, `renderHeader` |
| 스크롤 | `isScrolled`, `isTopButtonVisible` | `renderHeader`, `renderScrollTopButton` |
| 페이지 로드, 재시도 클릭 | `projects` (loading / success / error) | `renderProjects`, `renderFilters` |
| 언어 버튼 클릭 | `filter` | `renderProjects`, `renderFilters` |
| 폼 입력, 제출 | `form` | `renderForm` |

## 구현 메모

- **Flexbox와 Grid**: 네비게이션은 한 방향 정렬이라 Flexbox를, 카드는 행과 열을 함께 맞춰야 해서 Grid를 썼습니다.
- **부드러운 스크롤**: 앵커 링크에 CSS `scroll-behavior: smooth`를 적용했습니다. 동작 줄이기 설정을 켠 사용자에게는 적용하지 않습니다.
- **프로젝트 목록**: 최근 업데이트 순으로 최대 100개를 가져오며, 포크한 저장소는 `filter`로 제외합니다.
- **레이트 리밋**: 인증 없는 GitHub API는 시간당 60회로 제한됩니다. 403 응답을 받으면 에러 메시지와 재시도 버튼을 보여줍니다.
- **보안**: API에서 받은 문자열은 `escapeHtml`을 거친 뒤 `innerHTML`에 넣습니다.
- **문의 폼**: 유효성 검사 데모이며 입력 내용을 전송하거나 저장하지 않습니다.
