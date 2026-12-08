
// Actual Lex & Yacc Backend API
const API_URL = "https://lexyacc-calculator.onrender.com";

const expressionInput = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.getElementById("keypad");
const historyList = document.getElementById("history-list");
const clearHistoryButton = document.getElementById("clear-history");

let calculationHistory = [];
let isCalculating = false;

// Add a value to the expression input
function insertValue(value) {
    expressionInput.value += value;
    expressionInput.focus();
}

// Clear calculator
function clearCalculator() {
    expressionInput.value = "";
    resultDisplay.textContent = "0.00";
    expressionInput.focus();
}

// Delete last character
function deleteLastCharacter() {
    expressionInput.value = expressionInput.value.slice(0, -1);
    expressionInput.focus();
}

// Display calculation history
function renderHistory() {
    if (calculationHistory.length === 0) {
        historyList.innerHTML =
            '<p class="empty-history">Your calculations will appear here.</p>';
        return;
    }

    historyList.innerHTML = calculationHistory
        .map(item => `
            <div class="history-item">
                <span>${escapeHTML(item.expression)}</span>
                <strong>${escapeHTML(item.result)}</strong>
            </div>
        `)
        .join("");
}

// Prevent HTML injection in history
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Send expression to the real C calculator
async function calculate() {
    const expression = expressionInput.value.trim();

    if (!expression) {
        resultDisplay.textContent = "Enter an expression";
        return;
    }

    if (isCalculating) return;

    isCalculating = true;
    resultDisplay.textContent = "Calculating...";

    try {
        const response = await fetch(`${API_URL}/calculate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ expression })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Calculation request failed.");
        }

        const output = data.output || "No result returned.";

        resultDisplay.textContent = output;

        if (output.startsWith("Result:")) {
            const result = output.replace("Result:", "").trim();

            calculationHistory.unshift({
                expression,
                result
            });

            calculationHistory = calculationHistory.slice(0, 10);
            renderHistory();
        }

    } catch (error) {
        console.error("Calculator API Error:", error);
        resultDisplay.textContent = "API connection error";
    } finally {
        isCalculating = false;
    }
}

// Handle calculator button clicks
keypad.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button || isCalculating) return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) {
        insertValue(value);
    } else if (action === "clear") {
        clearCalculator();
    } else if (action === "backspace") {
        deleteLastCharacter();
    } else if (action === "calculate") {
        calculate();
    }
});

// Keyboard support
expressionInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        calculate();
    }

    if (event.key === "Escape") {
        clearCalculator();
    }
});

// Clear calculation history
clearHistoryButton.addEventListener("click", () => {
    calculationHistory = [];
    renderHistory();
});

// Initial setup
renderHistory();

console.log("LexYacc Calculator initialized.");
