const MIN_NAME_LENGTH = 2;

const form = document.getElementById("registrationForm");
const formAlert = document.getElementById("formAlert");
const successToast = document.getElementById("successToast");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const gradeInput = document.getElementById("grade");

const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const gradeError = document.getElementById("gradeError");

const scrollRegisterButtons = document.querySelectorAll(".js-scroll-register");

const startGameBtn = document.getElementById("startGameBtn");
const gameArea = document.getElementById("gameArea");
const target = document.getElementById("target");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");

let score = 0;
let timeLeft = 15;
let gameTimerId = null;
let gameActive = false;
let toastTimeoutId = null;

const MSG = {
  emptyFields: "Заполните все обязательные поля",
  invalidEmail: "Введите корректный e-mail",
  shortName: "Имя слишком короткое — минимум 2 символа",
  success: "Регистрация прошла успешно",
};

function isEmailValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function setFieldState(input, hasError) {
  input.classList.toggle("input--error", hasError);
}

function clearValidation() {
  [nameInput, emailInput, gradeInput].forEach((input) => {
    setFieldState(input, false);
  });
  nameError.textContent = "";
  emailError.textContent = "";
  gradeError.textContent = "";
  hideFormAlert();
}

function showFormAlert(message, type) {
  formAlert.hidden = false;
  formAlert.textContent = message;
  formAlert.className = `form-alert form-alert--${type}`;
}

function hideFormAlert() {
  formAlert.hidden = true;
  formAlert.textContent = "";
  formAlert.className = "form-alert";
}

function showSuccessToast() {
  successToast.hidden = false;
  successToast.classList.add("toast--visible");

  clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    successToast.classList.remove("toast--visible");
    successToast.hidden = true;
  }, 4500);
}

function scrollToRegister(event) {
  event.preventDefault();
  const registerSection = document.getElementById("register");
  const navHeight = document.querySelector(".top-nav")?.offsetHeight ?? 0;
  const top = registerSection.getBoundingClientRect().top + window.scrollY - navHeight - 12;
  window.scrollTo({ top, behavior: "smooth" });
}

scrollRegisterButtons.forEach((button) => {
  button.addEventListener("click", scrollToRegister);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearValidation();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const grade = gradeInput.value;

  const isNameEmpty = !name;
  const isEmailEmpty = !email;
  const isGradeEmpty = !grade;
  const isNameShort = !isNameEmpty && name.length < MIN_NAME_LENGTH;
  const isEmailInvalid = !isEmailEmpty && !isEmailValid(email);

  if (isNameEmpty && isEmailEmpty && isGradeEmpty) {
    setFieldState(nameInput, true);
    setFieldState(emailInput, true);
    setFieldState(gradeInput, true);
    showFormAlert(MSG.emptyFields, "error");
    return;
  }

  let hasErrors = false;

  if (isNameEmpty) {
    nameError.textContent = "Укажите имя";
    setFieldState(nameInput, true);
    hasErrors = true;
  } else if (isNameShort) {
    nameError.textContent = MSG.shortName;
    setFieldState(nameInput, true);
    hasErrors = true;
  }

  if (isEmailEmpty) {
    emailError.textContent = "Укажите e-mail";
    setFieldState(emailInput, true);
    hasErrors = true;
  } else if (isEmailInvalid) {
    emailError.textContent = MSG.invalidEmail;
    setFieldState(emailInput, true);
    hasErrors = true;
  }

  if (isGradeEmpty) {
    gradeError.textContent = "Выберите класс";
    setFieldState(gradeInput, true);
    hasErrors = true;
  }

  if (hasErrors) {
    const onlyEmailInvalid =
      isEmailInvalid && !isNameEmpty && !isNameShort && !isGradeEmpty;
    const hasEmptyField = isNameEmpty || isEmailEmpty || isGradeEmpty;

    if (onlyEmailInvalid) {
      showFormAlert(MSG.invalidEmail, "error");
    } else if (hasEmptyField) {
      showFormAlert(MSG.emptyFields, "error");
    } else if (isNameShort) {
      showFormAlert(MSG.shortName, "error");
    } else {
      showFormAlert(MSG.emptyFields, "error");
    }
    return;
  }

  showFormAlert(MSG.success, "success");
  showSuccessToast();
  form.reset();
  clearValidation();
});

[nameInput, emailInput, gradeInput].forEach((input) => {
  input.addEventListener("input", () => {
    setFieldState(input, false);
    if (input === nameInput) nameError.textContent = "";
    if (input === emailInput) emailError.textContent = "";
    if (input === gradeInput) gradeError.textContent = "";
  });
});

function moveTargetRandomly() {
  const areaRect = gameArea.getBoundingClientRect();
  const targetSize = target.offsetWidth;
  const maxX = Math.max(0, areaRect.width - targetSize);
  const maxY = Math.max(0, areaRect.height - targetSize);
  target.style.left = `${Math.floor(Math.random() * maxX)}px`;
  target.style.top = `${Math.floor(Math.random() * maxY)}px`;
}

function stopGame() {
  gameActive = false;
  clearInterval(gameTimerId);
  gameTimerId = null;
  startGameBtn.disabled = false;
  startGameBtn.textContent = "Сыграть еще";
}

function startGame() {
  if (gameActive) return;

  gameActive = true;
  score = 0;
  timeLeft = 15;
  scoreEl.textContent = "0";
  timerEl.textContent = "15";
  startGameBtn.disabled = true;
  startGameBtn.textContent = "Игра идет...";
  moveTargetRandomly();

  gameTimerId = setInterval(() => {
    timeLeft -= 1;
    timerEl.textContent = String(timeLeft);
    if (timeLeft <= 0) stopGame();
  }, 1000);
}

startGameBtn.addEventListener("click", startGame);

target.addEventListener("click", () => {
  if (!gameActive) return;
  score += 1;
  scoreEl.textContent = String(score);
  moveTargetRandomly();
});
