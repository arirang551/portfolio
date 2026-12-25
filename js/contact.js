// 문의 폼 유효성 검사

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const contactForm = document.querySelector('#contact-form');
const formSuccess = document.querySelector('#form-success');
const formFields = [...contactForm.querySelectorAll('input, textarea')];

// 필드별 검사 규칙. 문제가 없으면 빈 문자열을 돌려준다.
const validators = {
  name: (value) => (value ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    if (!value) return '이메일을 입력해 주세요.';
    return EMAIL_PATTERN.test(value) ? '' : '이메일 형식이 올바르지 않습니다. 예: name@example.com';
  },
  message: (value) => (value ? '' : '메시지를 입력해 주세요.'),
};

const validateField = ({ name, value }) => validators[name](value.trim());

const renderForm = () => {
  const { errors, isSuccess } = state.form;

  formFields.forEach((field) => {
    const message = errors[field.name] ?? '';
    document.querySelector(`#${field.id}-error`).textContent = message;
    field.classList.toggle('invalid', Boolean(message));
    field.setAttribute('aria-invalid', String(Boolean(message)));
  });

  formSuccess.textContent = isSuccess ? '모든 항목이 올바르게 입력되었습니다. 확인해 주셔서 감사합니다!' : '';
};

// 한 필드를 검사하고 결과를 상태에 반영한다.
const updateField = (field) => {
  const { errors, touched } = state.form;
  setState({
    form: {
      errors: { ...errors, [field.name]: validateField(field) },
      touched: { ...touched, [field.name]: true },
      isSuccess: false,
    },
  });
};

formFields.forEach((field) => {
  // 처음 입력하는 도중에는 에러를 띄우지 않고, 한 번 검사한 필드만 입력할 때마다 다시 검사한다.
  field.addEventListener('input', () => {
    if (state.form.touched[field.name]) {
      updateField(field);
    } else if (state.form.isSuccess) {
      setState({ form: { ...state.form, isSuccess: false } });
    }
  });

  // 내용을 적고 필드를 벗어나면 검사한다.
  field.addEventListener('blur', () => {
    if (field.value) updateField(field);
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault(); // 페이지가 새로고침되는 기본 동작을 막는다

  const errors = Object.fromEntries(formFields.map((field) => [field.name, validateField(field)]));
  const firstInvalidField = formFields.find(({ name }) => errors[name]);

  if (firstInvalidField) {
    setState({ form: { errors, touched: { name: true, email: true, message: true }, isSuccess: false } });
    firstInvalidField.focus();
    return;
  }

  contactForm.reset();
  setState({ form: { errors: {}, touched: {}, isSuccess: true } });
});

subscribe(['form'], renderForm);
