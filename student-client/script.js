const submitButton = document.getElementById("submit-response");
const responseMessage = document.getElementById("response-message");

submitButton.addEventListener("click", async () => {

    const selectedResponse =
        document.querySelector('input[name="response"]:checked');

    if (!selectedResponse) {
        responseMessage.textContent =
            "Please select a response before submitting.";

        responseMessage.style.color = "#dc2626";
        return;
    }

    submitButton.disabled = true;

    try {
        const response = await fetch(
            "/v1/attempts/9001/responses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messageId: 45,
                    responseOptionId: Number(selectedResponse.value)
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Submission failed");
        }

        responseMessage.textContent =
            `Simulation completed! Score: ${result.currentScore}/10`;

        responseMessage.style.color = "#15803d";

        console.log("Response recorded:", result);

    } catch (error) {
        responseMessage.textContent = error.message;
        responseMessage.style.color = "#dc2626";
        submitButton.disabled = false;
    }
});

// Load student assignments from the API
async function loadAssignments() {
    try {
        const response = await fetch(
            "/v1/students/105/assignments"
        );

        if (!response.ok) {
            throw new Error("Failed to load assignments");
        }

        const assignments = await response.json();

        console.log("Assignments received:", assignments); 
        const container = document.getElementById("assigned-simulations");

container.innerHTML = "";

assignments.forEach((assignment, index) => {
    const button = document.createElement("button");

    button.className = index === 0
        ? "simulation active"
        : "simulation";

    button.textContent = assignment.title;

    const deadline = document.createElement("span");

    deadline.textContent = "Due: " +
        new Date(assignment.deadline).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });

    button.appendChild(deadline);
    container.appendChild(button);
});

    } catch (error) {
        console.error("API Error:", error);
    }
}

loadAssignments();

// Load simulation messages and response options
async function loadSimulation() {
    try {
        const response = await fetch(
            "/v1/simulations/12/messages"
        );

        if (!response.ok) {
            throw new Error("Failed to load messages");
        }

        const messages = await response.json();
        const message = messages[0];

        document.querySelector(".client-message strong")
            .textContent = message.sender;

        document.querySelector(".client-message p")
            .textContent = message.content;

        const optionsResponse = await fetch(
            `/v1/messages/${message.messageId}/responses`
        );

        if (!optionsResponse.ok) {
            throw new Error("Failed to load responses");
        }

        const options = await optionsResponse.json();
        const container = document.querySelector(".responses");

        container.innerHTML = "";

        options.forEach(option => {
            const label = document.createElement("label");
            const input = document.createElement("input");

            input.type = "radio";
            input.name = "response";
            input.value = option.responseOptionId;

            label.appendChild(input);
            label.appendChild(
                document.createTextNode(" " + option.text)
            );

            container.appendChild(label);
        });

        console.log("Simulation loaded successfully");

    } catch (error) {
        console.error("Simulation API Error:", error);
    }
}

loadSimulation();