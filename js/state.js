// 모든 기능이 같은 흐름을 따른다.
//   이벤트 발생 → setState()로 상태 변경 → 그 상태를 구독한 render 함수 실행

const state = {
  theme: 'light', // 'light' | 'dark'
  isMenuOpen: false,
  isScrolled: false,
  isTopButtonVisible: false,
  projects: { status: 'idle', items: [], errorMessage: '' }, // idle | loading | success | error
  filter: '전체',
  form: { errors: {}, touched: {}, isSuccess: false },
};

const subscribers = [];

// keys 중 하나라도 바뀌면 render를 실행하도록 등록한다.
const subscribe = (keys, render) => {
  subscribers.push({ keys, render });
};

// 상태를 바꾸는 유일한 통로. 실제로 값이 달라진 경우에만 화면을 다시 그린다.
const setState = (patch) => {
  const changedKeys = Object.keys(patch).filter((key) => state[key] !== patch[key]);
  if (changedKeys.length === 0) return;

  Object.assign(state, patch);

  subscribers
    .filter(({ keys }) => keys.some((key) => changedKeys.includes(key)))
    .forEach(({ render }) => render());
};
