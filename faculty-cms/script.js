const createButton = document.getElementById("create-simulation");
const facultyMessage = document.getElementById("faculty-message");

createButton.addEventListener("click", () => {
    facultyMessage.textContent =
        "Create Simulation feature will connect to the Faculty API.";

    facultyMessage.style.color = "#145fd7";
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