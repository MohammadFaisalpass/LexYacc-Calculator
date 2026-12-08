
const API_URL = "https://lexyacc-calculator.onrender.com";

const expressionInput = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.getElementById("keypad");
const historyList = document.getElementById("history-list");
const clearHistoryButton = document.getElementById("clear-history");

const degButton = document.getElementById("mode-deg");
const radButton = document.getElementById("mode-rad");

let calculationHistory = [];
let isCalculating = false;
let justCalculated = false;
let angleMode = "DEG";

function insertValue(value) {
    if (justCalculated) {
        if (/^[0-9.(a-z]/i.test(value)) {
            expressionInput.value = "";
        }
        justCalculated = false;
    }

    expressionInput.value += value;
    expressionInput.focus();
}

function clearCalculator() {
    expressionInput.value = "";
    resultDisplay.textContent = "0.00";
    justCalculated = false;
    expressionInput.focus();
}

function deleteLastCharacter() {
    expressionInput.value = expressionInput.value.slice(0, -1);
    justCalculated = false;
    expressionInput.focus();
}

function setAngleMode(mode) {
    angleMode = mode;
    degButton.classList.toggle("active", mode === "DEG");
    radButton.classList.toggle("active", mode === "RAD");
}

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

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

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
        const finalExpression = `${angleMode} ${expression}`;

        const response = await fetch(`${API_URL}/calculate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                expression: finalExpression
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Calculation request failed.");
        }

        const output = data.output || "No result returned.";
        resultDisplay.textContent = output;

        if (output.startsWith("Result:")) {
            justCalculated = true;

            const result = output.replace("Result:", "").trim();

            calculationHistory.unshift({
                expression: `${expression} [${angleMode}]`,
                result
            });

            calculationHistory = calculationHistory.slice(0, 10);
            renderHistory();
        } else {
            justCalculated = false;
        }

    } catch (error) {
        console.error("Calculator API Error:", error);
        resultDisplay.textContent = "API connection error";
        justCalculated = false;
    } finally {
        isCalculating = false;
    }
}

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

degButton.addEventListener("click", () => setAngleMode("DEG"));
radButton.addEventListener("click", () => setAngleMode("RAD"));

expressionInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        calculate();
        return;
    }

    if (event.key === "Escape") {
        clearCalculator();
        return;
    }

    if (justCalculated && event.key.length === 1) {
        if (/[0-9.(a-z]/i.test(event.key)) {
            expressionInput.value = "";
        }
        justCalculated = false;
    }
});

clearHistoryButton.addEventListener("click", () => {
    calculationHistory = [];
    renderHistory();
});

setAngleMode("DEG");
renderHistory();

console.log("LexYacc Scientific Calculator initialized.");
