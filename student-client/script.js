const submitButton = document.getElementById("submit-response");
const responseMessage = document.getElementById("response-message");

let studentId;
let scenarioId;
let attemptId;
let questionId;

// API request helper
async function apiRequest(url, data) {
    const response = await fetch(url, data === undefined ? {} : {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error_message || "API request failed");
    }

    return result;
}

// Login and load assigned scenarios
async function initialize() {
    submitButton.disabled = true;

    try {
        const login = await apiRequest("/v1/login/", {
            username: "student105",
            password: "demo105"
        });

        studentId = login.student_id;

        const scenarios = await apiRequest(
            `/v1/students/${studentId}/scenarios/`
        );

        const container = document.getElementById("assigned-simulations");
        container.innerHTML = "";

        for (const scenario of scenarios.array) {
            const details = await apiRequest(
                `/v1/students/${studentId}/scenarios/${scenario.scenario_id}`
            );

            const button = document.createElement("button");
            button.className = "simulation";
            button.textContent = details.name;

            const deadline = document.createElement("span");
            deadline.textContent = "Due: " +
                new Date(details.duedate).toLocaleDateString("en-US");

            button.appendChild(deadline);
            container.appendChild(button);

            button.addEventListener("click", async () => {
                try {
                    submitButton.disabled = true;

                    document.querySelectorAll(".simulation")
                        .forEach(b => b.classList.remove("active"));

                    button.classList.add("active");

                    scenarioId = scenario.scenario_id;
                    attemptId = details.array[0].attempt_id;

                    document.querySelector(".simulation-title h2")
                        .textContent = "Simulation: " + details.name;

                    await loadQuestion(0, 0);
                } catch (error) {
                    showError(error);
                }
            });
        }

        const firstButton = container.querySelector("button");
        if (firstButton) firstButton.click();

    } catch (error) {
        showError(error);
    }
}

// Load questions and submit answers
async function loadQuestion(currentQuestion, answerId) {
    const result = await apiRequest("/v1/questions/next/", {
        scenario_id: scenarioId,
        current_question_id: currentQuestion,
        answer_id: answerId,
        student_id: studentId,
        attempt_id: attemptId
    });

    if (result.finished) {
        await loadResult();
        return;
    }

    questionId = result.question_id;

    document.querySelector(".client-message p")
        .textContent = result.question_text;

    document.querySelector(".simulation-title p")
        .textContent = `Attempt: ${attemptId}`;

    document.querySelector(".status")
        .textContent = "In Progress";

    const container = document.querySelector(".responses");
    container.innerHTML = "";

    result.array.forEach(answer => {
        const label = document.createElement("label");
        const input = document.createElement("input");

        input.type = "radio";
        input.name = "response";
        input.value = answer.answer_id;

        label.appendChild(input);
        label.appendChild(
            document.createTextNode(" " + answer.answer_text)
        );

        container.appendChild(label);
    });

    responseMessage.textContent = "";
    submitButton.disabled = false;
}

// Display result graphic
async function loadResult() {
    const result = await apiRequest(`/v1/results/${scenarioId}`, {
        student_id: studentId,
        attempt_id: attemptId
    });

    responseMessage.textContent = "Simulation completed!";
    responseMessage.style.color = "#15803d";

    document.querySelector(".status")
        .textContent = "Completed";

    document.querySelector(".responses").innerHTML = "";

    const graphic = document.createElement("img");

    graphic.src = "data:image/svg+xml;base64," + result.graphic;
    graphic.alt = "Simulation score";
    graphic.style.maxWidth = "100%";
    graphic.style.marginTop = "15px";

    responseMessage.appendChild(graphic);

    submitButton.disabled = true;
}

// Error handling
function showError(error) {
    responseMessage.textContent = error.message;
    responseMessage.style.color = "#dc2626";
    console.error(error);
}

// Submit selected answer
submitButton.addEventListener("click", async () => {
    const selected = document.querySelector(
        'input[name="response"]:checked'
    );

    if (!selected) {
        showError(new Error("Please select a response."));
        return;
    }

    submitButton.disabled = true;

    try {
        await loadQuestion(questionId, Number(selected.value));
    } catch (error) {
        showError(error);
        submitButton.disabled = false;
    }
});

initialize();