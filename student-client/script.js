const submitButton = document.getElementById("submit-response");
const responseMessage = document.getElementById("response-message");

submitButton.addEventListener("click", () => {
    const selectedResponse =
        document.querySelector('input[name="response"]:checked');

    if (!selectedResponse) {
        responseMessage.textContent =
            "Please select a response before submitting.";

        responseMessage.style.color = "#dc2626";
        return;
    }

    responseMessage.textContent =
        "Response submitted successfully.";

    responseMessage.style.color = "#15803d";

    console.log(
        "Selected response:",
        selectedResponse.value
    );
});