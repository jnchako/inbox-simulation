const createButton = document.getElementById("create-simulation");
const facultyMessage = document.getElementById("faculty-message");
createButton.addEventListener("click", async () => {

    const title = prompt("Enter simulation title:");
    if (!title || !title.trim()) return;

    const description = prompt("Enter simulation description:");
    if (!description || !description.trim()) return;

    try {
        const response = await fetch("/simulations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title.trim(),
                description: description.trim(),
                status: "draft",
                createdBy: 22
            })
        });

        const simulation = await response.json();

        if (!response.ok) {
            throw new Error(simulation.message);
        }

        facultyMessage.textContent =
            `Simulation "${simulation.title}" created successfully!`;

        facultyMessage.style.color = "#15803d";

        console.log("Simulation created:", simulation);

    } catch (error) {
        facultyMessage.textContent = error.message;
        facultyMessage.style.color = "#dc2626";
    }
});

const editButtons = document.querySelectorAll(".simulation-row button");

editButtons.forEach((button) => {
    button.addEventListener("click", () => {
        facultyMessage.textContent =
            "Simulation selected for editing.";

        facultyMessage.style.color = "#15803d";
    });
});

const actionButtons = document.querySelectorAll(".action-card");

actionButtons.forEach((button) => {
    button.addEventListener("click", () => {
        facultyMessage.textContent =
            `${button.textContent.trim()} selected.`;
    });
});

// Load student results from the API
async function loadResults() {
    const container = document.getElementById("student-results");

    try {
        const response = await fetch("/simulations/12/results");

        if (!response.ok) {
            throw new Error("Failed to load results");
        }

        const results = await response.json();

        container.innerHTML = "";

        if (results.length === 0) {
            container.innerHTML =
                '<tr><td colspan="5">No results available yet.</td></tr>';
            return;
        }

        results.forEach(result => {
            const row = document.createElement("tr");

            const values = [
                result.studentName,
                "Customer Service – Client Inquiry",
                result.attemptId,
                result.totalScore * 10 + "%",
                "Completed"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            row.lastElementChild.className = "completed";
            container.appendChild(row);
        });

        console.log("Faculty results received:", results);

    } catch (error) {
        container.innerHTML =
            '<tr><td colspan="5">Unable to load results.</td></tr>';

        console.error("Faculty API Error:", error);
    }
}

loadResults();