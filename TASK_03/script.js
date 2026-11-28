const tempInput = document.getElementById("tempInput");
const outputMode = document.getElementById("outputMode");
const convertBtn = document.getElementById("convertBtn");
const errorBox = document.getElementById("errorBox");
const resultsBox = document.getElementById("resultsBox");

const ABSOLUTE_ZERO = {
  C: -273.15,
  F: -459.67,
  K: 0
};

function formatNumber(num) {
  return Number(num.toFixed(2)).toString();
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.style.display = "block";
  resultsBox.innerHTML = "";
}

function clearError() {
  errorBox.textContent = "";
  errorBox.style.display = "none";
}

function toCelsius(value, unit) {
  if (unit === "C") return value;
  if (unit === "F") return ((value - 32) * 5) / 9;
  return value - 273.15;
}

function convertTemperature() {
  const rawValue = tempInput.value.trim();
  const selectedUnit = document.querySelector('input[name="inputUnit"]:checked').value;
  const mode = outputMode.value;

  if (!rawValue || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(rawValue)) {
    showError("Invalid input: Please enter a valid number (e.g., 20, -15.5, or 98.6).");
    return;
  }

  const numericValue = parseFloat(rawValue);
  const minAllowed = ABSOLUTE_ZERO[selectedUnit];

  if (numericValue < minAllowed) {
    const unitSymbol = selectedUnit === "K" ? "K" : `°${selectedUnit}`;
    showError(`Absolute zero violation: Temperature cannot be below ${minAllowed} ${unitSymbol}.`);
    return;
  }

  clearError();

  const celsius = toCelsius(numericValue, selectedUnit);
  const fahrenheit = (celsius * 9) / 5 + 32;
  const kelvin = celsius + 273.15;

  const outputs = [
    { code: "C", name: "Celsius", formatted: `${formatNumber(celsius)} °C` },
    { code: "F", name: "Fahrenheit", formatted: `${formatNumber(fahrenheit)} °F` },
    { code: "K", name: "Kelvin", formatted: `${formatNumber(kelvin)} K` }
  ];

  const visibleOutputs =
    mode === "ALL" ? outputs : outputs.filter((item) => item.code === mode);

  resultsBox.innerHTML = visibleOutputs
    .map(
      (item) => `
      <div class="result-item">
        <span class="result-name">${item.name}</span>
        <span class="result-value">${item.formatted}</span>
      </div>
    `
    )
    .join("");
}

tempInput.addEventListener("input", convertTemperature);
outputMode.addEventListener("change", convertTemperature);
document.querySelectorAll('input[name="inputUnit"]').forEach((radio) => {
  radio.addEventListener("change", convertTemperature);
});
convertBtn.addEventListener("click", convertTemperature);

convertTemperature();