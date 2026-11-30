const previousOperandEl = document.getElementById("previous-operand");
const currentOperandEl = document.getElementById("current-operand");

const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");
const clearButton = document.querySelector('[data-action="clear"]');
const deleteButton = document.querySelector('[data-action="delete"]');
const equalsButton = document.querySelector('[data-action="equals"]');

let currentOperand = "0";
let previousOperand = "";
let selectedOperator = null;
let shouldResetScreen = false;
let hasError = false;

function resetCalculator() {
  currentOperand = "0";
  previousOperand = "";
  selectedOperator = null;
  shouldResetScreen = false;
  hasError = false;
  clearActiveOperatorUI();
  updateDisplay();
}

function appendNumber(digit) {
  if (hasError) {
    resetCalculator();
  }

  if (shouldResetScreen) {
    currentOperand = "0";
    shouldResetScreen = false;
  }

  if (digit === "." && currentOperand.includes(".")) {
    return;
  }

  if (currentOperand === "0" && digit !== ".") {
    currentOperand = digit;
  } else {
    if (currentOperand.replace(".", "").length >= 15) return;
    currentOperand += digit;
  }

  clearActiveOperatorUI();
  updateDisplay();
}

function deleteLastDigit() {
  if (hasError) {
    resetCalculator();
    return;
  }

  if (shouldResetScreen) {
    return;
  }

  if (currentOperand.length <= 1 || (currentOperand.length === 2 && currentOperand.startsWith("-"))) {
    currentOperand = "0";
  } else {
    currentOperand = currentOperand.slice(0, -1);
  }

  updateDisplay();
}

function chooseOperator(operator) {
  if (hasError) {
    resetCalculator();
  }

  // Allow changing the operator if user hasn't entered the second number yet
  if (selectedOperator !== null && shouldResetScreen) {
    selectedOperator = operator;
    highlightActiveOperator(operator);
    updateDisplay();
    return;
  }

  // Evaluate pending operation automatically for operator chaining (e.g., 5 + 3 × 2)
  if (selectedOperator !== null) {
    evaluate();
    if (hasError) return;
  }

  previousOperand = currentOperand;
  selectedOperator = operator;
  shouldResetScreen = true;
  highlightActiveOperator(operator);
  updateDisplay();
}

function evaluate() {
  if (selectedOperator === null || shouldResetScreen || hasError) {
    return;
  }

  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);

  if (isNaN(prev) || isNaN(current)) {
    return;
  }

  let result;

  switch (selectedOperator) {
    case "+":
      result = prev + current;
      break;
    case "−":
      result = prev - current;
      break;
    case "×":
      result = prev * current;
      break;
    case "÷":
      if (current === 0) {
        triggerError("Cannot divide by 0");
        return;
      }
      result = prev / current;
      break;
    default:
      return;
  }

  // Clean floating-point inaccuracies (e.g., 0.1 + 0.2 = 0.3)
  result = Math.round(result * 1e12) / 1e12;

  previousOperand = "";
  selectedOperator = null;
  currentOperand = result.toString();
  shouldResetScreen = true;
  clearActiveOperatorUI();
  updateDisplay();
}

function triggerError(message) {
  hasError = true;
  currentOperand = message;
  previousOperand = "";
  selectedOperator = null;
  shouldResetScreen = true;
  clearActiveOperatorUI();
  updateDisplay();
}

function formatNumber(numStr) {
  if (hasError) return numStr;

  const [integerPart, decimalPart] = numStr.split(".");
  const parsedInt = parseFloat(integerPart);
  const formattedInt = isNaN(parsedInt) ? "" : parsedInt.toLocaleString("en-US");

  if (decimalPart !== undefined) {
    return `${formattedInt}.${decimalPart}`;
  }
  return formattedInt;
}

function updateDisplay() {
  currentOperandEl.classList.remove("shrink-1", "shrink-2", "error");

  if (hasError) {
    currentOperandEl.textContent = currentOperand;
    currentOperandEl.classList.add("error");
    previousOperandEl.textContent = "";
    return;
  }

  const formattedCurrent = formatNumber(currentOperand);
  currentOperandEl.textContent = formattedCurrent;

  if (formattedCurrent.length > 14) {
    currentOperandEl.classList.add("shrink-2");
  } else if (formattedCurrent.length > 10) {
    currentOperandEl.classList.add("shrink-1");
  }

  if (selectedOperator !== null) {
    previousOperandEl.textContent = `${formatNumber(previousOperand)} ${selectedOperator}`;
  } else {
    previousOperandEl.textContent = "";
  }
}

function highlightActiveOperator(operator) {
  clearActiveOperatorUI();
  operatorButtons.forEach((btn) => {
    if (btn.dataset.operator === operator) {
      btn.classList.add("active-op");
    }
  });
}

function clearActiveOperatorUI() {
  operatorButtons.forEach((btn) => btn.classList.remove("active-op"));
}

// Button Click Event Listeners (No inline onclick attributes)
numberButtons.forEach((button) => {
  button.addEventListener("click", () => appendNumber(button.dataset.number));
});

operatorButtons.forEach((button) => {
  button.addEventListener("click", () => chooseOperator(button.dataset.operator));
});

equalsButton.addEventListener("click", evaluate);
clearButton.addEventListener("click", resetCalculator);
deleteButton.addEventListener("click", deleteLastDigit);

// Keyboard Support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if ((key >= "0" && key <= "9") || key === ".") {
    appendNumber(key);
    animateButtonPress(`[data-number="${key}"]`);
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    event.preventDefault();
    const operatorMap = { "+": "+", "-": "−", "*": "×", "/": "÷" };
    const mappedOp = operatorMap[key];
    chooseOperator(mappedOp);
    animateButtonPress(`[data-operator="${mappedOp}"]`);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    evaluate();
    animateButtonPress('[data-action="equals"]');
  } else if (key === "Backspace") {
    deleteLastDigit();
    animateButtonPress('[data-action="delete"]');
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    resetCalculator();
    animateButtonPress('[data-action="clear"]');
  }
});

function animateButtonPress(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 100);
}

// Initialize display
updateDisplay();