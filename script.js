const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let currentValue = "0";
let storedValue = null;
let operator = null;
let shouldResetDisplay = false;
let hasError = false;

const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

function formatValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "Error";
  if (Math.abs(number) >= 1e12 || (Math.abs(number) > 0 && Math.abs(number) < 1e-7)) {
    return number.toExponential(6).replace(/\.?0+e/, "e");
  }

  return String(Number(number.toPrecision(10)));
}

function render() {
  display.textContent = currentValue;
  expression.textContent = storedValue !== null && operator
    ? `${formatValue(storedValue)} ${operatorSymbols[operator]}`
    : "";
  keypad.querySelectorAll("[data-operator]").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.operator === operator && !shouldResetDisplay);
  });
}

function reset() {
  currentValue = "0";
  storedValue = null;
  operator = null;
  shouldResetDisplay = false;
  hasError = false;
  render();
}

function inputDigit(digit) {
  if (hasError) reset();
  if (shouldResetDisplay) {
    currentValue = digit;
    shouldResetDisplay = false;
  } else if (currentValue === "0") {
    currentValue = digit;
  } else if (currentValue.replace("-", "").length < 15) {
    currentValue += digit;
  }
  render();
}

function inputDecimal() {
  if (hasError) reset();
  if (shouldResetDisplay) {
    currentValue = "0.";
    shouldResetDisplay = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  render();
}

function calculate(left, right, operation) {
  switch (operation) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return right === 0 ? NaN : left / right;
    default: return right;
  }
}

function setOperator(nextOperator) {
  if (hasError) reset();
  const value = Number(currentValue);

  if (operator && !shouldResetDisplay) {
    const result = calculate(storedValue, value, operator);
    currentValue = formatValue(result);
    if (currentValue === "Error") {
      hasError = true;
      storedValue = null;
      operator = null;
      shouldResetDisplay = true;
      render();
      return;
    }
    storedValue = Number(currentValue);
  } else {
    storedValue = value;
  }

  operator = nextOperator;
  shouldResetDisplay = true;
  render();
}

function equals() {
  if (!operator || storedValue === null || hasError) return;
  const completedExpression = `${formatValue(storedValue)} ${operatorSymbols[operator]} ${currentValue} =`;
  const result = calculate(storedValue, Number(currentValue), operator);
  currentValue = formatValue(result);
  hasError = currentValue === "Error";
  storedValue = null;
  operator = null;
  shouldResetDisplay = true;
  render();
  expression.textContent = hasError ? "Cannot divide by zero" : completedExpression;
}

function applyAction(action) {
  if (action === "clear") {
    reset();
  } else if (action === "equals") {
    equals();
  } else if (action === "decimal") {
    inputDecimal();
  } else if (action === "sign" && !hasError) {
    if (currentValue !== "0") currentValue = currentValue.startsWith("-") ? currentValue.slice(1) : `-${currentValue}`;
    render();
  } else if (action === "percent" && !hasError) {
    currentValue = formatValue(Number(currentValue) / 100);
    shouldResetDisplay = false;
    render();
  } else if (action === "backspace" && !hasError && !shouldResetDisplay) {
    currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
    if (currentValue === "-") currentValue = "0";
    render();
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit !== undefined) {
    inputDigit(button.dataset.digit);
  } else if (button.dataset.operator) {
    setOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    applyAction(button.dataset.action);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    inputDigit(event.key);
  } else if (event.key === ".") {
    inputDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    setOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Escape") {
    reset();
  } else if (event.key === "Backspace") {
    applyAction("backspace");
  } else if (event.key === "%") {
    applyAction("percent");
  }
});

render();
