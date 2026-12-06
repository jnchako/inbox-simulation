const students = [
    {
        studentId: 105,
        name: "Juan Gaytan",
        fname: "Juan",
        lname: "Gaytan",
        email: "student105@example.com",
        username: "student105"
    }
];

const simulations = [
    {
        simulationId: 12,
        title: "Customer Service – Client Inquiry",
        description: "Practice professional customer communication.",
        status: "available"
    }
];

const assignments = [
    {
        assignmentId: 501,
        studentId: 105,
        simulationId: 12,
        title: "Customer Service – Client Inquiry",
        status: "available",
        availableDate: "2026-12-05T00:00:00",
        deadline: "2026-12-10T23:59:00"
    }
];
const messages = [
    {
        messageId: 45,
        simulationId: 12,
        sender: "Client",
        recipient: "Student",
        subject: "Order Status",
        content: "Hi, I placed an order last week and it still hasn't arrived. Could you please let me know the status of my shipment?"
    }
];

const responseOptions = [
    {
        responseOptionId: 1,
        messageId: 45,
        text: "I will check the status of your order and confirm the tracking information in a few minutes.",
        scoreValue: 10
    },
    {
        responseOptionId: 2,
        messageId: 45,
        text: "Your order has already been shipped and should arrive today.",
        scoreValue: 5
    },
    {
        responseOptionId: 3,
        messageId: 45,
        text: "I don't have that information, but you can contact a different department.",
        scoreValue: 0
    }
];
const attempts = [
    {
        attemptId: 9001,
        studentId: 105,
        simulationId: 12,
        assignmentId: 501,
        status: "in_progress",
        currentScore: 0,
        responses: []
    }
];
const results = [];

module.exports = {
    students,
    simulations,
    assignments,
    messages,
    responseOptions,
    attempts,
    results
};
