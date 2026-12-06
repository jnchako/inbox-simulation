const express = require("express");
const router = express.Router();

const {
    students,
    assignments,
    simulations,
    messages,
    responseOptions,
    attempts,
    results
} = require("../data");

// Health check
router.get("/health", (req, res) => {
    res.json({
        message: "Student Client API is working"
    });
});

// Get student assignments
router.get("/students/:studentId/assignments", (req, res) => {

    const studentId = Number(req.params.studentId);

    const student = students.find(
        s => s.studentId === studentId
    );

    if (!student) {
        return res.status(404).json({
            message: "Student not found."
        });
    }

    const studentAssignments = assignments
        .filter(a => a.studentId === studentId)
        .map(({ studentId, ...assignment }) => assignment);

    res.status(200).json(studentAssignments);
});

// Get simulation messages
router.get("/simulations/:simulationId/messages", (req, res) => {

    const simulationId = Number(req.params.simulationId);

    const simulation = simulations.find(
        s => s.simulationId === simulationId
    );

    if (!simulation) {
        return res.status(404).json({
            message: "Simulation not found."
        });
    }

    const simulationMessages = messages
        .filter(m => m.simulationId === simulationId)
        .map(({ simulationId, ...message }) => message);

    res.status(200).json(simulationMessages);
});

// Get message response options
router.get("/messages/:messageId/responses", (req, res) => {

    const messageId = Number(req.params.messageId);

    const message = messages.find(
        m => m.messageId === messageId
    );

    if (!message) {
        return res.status(404).json({
            message: "Message not found."
        });
    }

    const options = responseOptions.filter(
        r => r.messageId === messageId
    );

    res.status(200).json(options);
});

// Submit student response
router.post("/attempts/:attemptId/responses", (req, res) => {

    const attemptId = Number(req.params.attemptId);
    const { messageId, responseOptionId } = req.body;

    const attempt = attempts.find(
        a => a.attemptId === attemptId
    );

    const message = messages.find(
        m => m.messageId === messageId
    );

    const option = responseOptions.find(
        r => r.responseOptionId === responseOptionId
        && r.messageId === messageId
    );

    if (!attempt || !message || !option ||
        message.simulationId !== attempt.simulationId) {
        return res.status(404).json({
            message: "Attempt, message or response not found."
        });
    }

    if (attempt.status === "completed") {
        return res.status(409).json({
            message: "Attempt already completed."
        });
    }

    attempt.responses.push({
        messageId,
        responseOptionId
    });

    attempt.currentScore += option.scoreValue;
    attempt.status = "completed";

    const assignment = assignments.find(
        a => a.assignmentId === attempt.assignmentId
    );

    if (assignment) {
        assignment.status = "completed";
    }

    results.push({
        attemptId,
        studentId: attempt.studentId,
        simulationId: attempt.simulationId,
        status: "completed",
        totalScore: attempt.currentScore,
        completedAt: new Date().toISOString()
    });

    res.status(200).json({
        responseRecorded: true,
        nextMessageId: null,
        currentScore: attempt.currentScore
    });
});

module.exports = router;