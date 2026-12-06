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

// Official API - Student login
router.post("/login", (req, res) => {
    const { username, password } = req.body || {};

    const student = students.find(
        s => s.username === username
    );

    if (!student || username !== "student105" ||
        password !== "demo105") {
        return res.status(401).json({
            status: 401,
            error_message: "Invalid credentials."
        });
    }

    res.json({
        status: 200,
        error_message: "",
        student_id: student.studentId
    });
});

// Official API - Get student information
router.get("/students/:id", (req, res) => {
    const student = students.find(
        s => s.studentId === Number(req.params.id)
    );

    if (!student) {
        return res.status(404).json({
            status: 404,
            error_message: "Student not found."
        });
    }

    res.json({
        status: 200,
        error_message: "",
        fname: student.fname,
        lname: student.lname,
        email: student.email
    });
});

// Official API - Update student information
router.patch("/students/:id", (req, res) => {
    const student = students.find(
        s => s.studentId === Number(req.params.id)
    );

    if (!student) {
        return res.status(404).json({
            status: 404,
            error_message: "Student not found."
        });
    }

    const { fname, lname, email } = req.body || {};

    if (fname !== undefined) student.fname = fname;
    if (lname !== undefined) student.lname = lname;
    if (email !== undefined) student.email = email;

    student.name = `${student.fname} ${student.lname}`;

    res.json({
        status: 200,
        error_message: ""
    });
});

// Official API - Create student
router.post("/students", (req, res) => {
    const { fname, lname, email } = req.body || {};

    if (!fname || !lname || !email) {
        return res.status(400).json({
            status: 400,
            error_message: "Missing required fields."
        });
    }

    const studentId = Math.max(
        0, ...students.map(s => s.studentId)
    ) + 1;

    students.push({
        studentId,
        fname,
        lname,
        email,
        name: `${fname} ${lname}`
    });

    res.status(201).json({
        status: 201,
        error_message: "",
        student_id: studentId
    });
});

// Official API - Get student scenarios
router.get("/students/:id/scenarios", (req, res) => {
    const studentId = Number(req.params.id);

    const student = students.find(
        s => s.studentId === studentId
    );

    if (!student) {
        return res.status(404).json({
            status: 404,
            error_message: "Student not found."
        });
    }

    const scenarios = assignments
        .filter(a => a.studentId === studentId)
        .map(a => ({
            scenario_id: a.simulationId
        }));

    res.json({
        status: 200,
        error_message: "",
        array: scenarios
    });
});

// Official API - Get assigned scenario details
router.get("/students/:id/scenarios/:scenario_id", (req, res) => {
    const studentId = Number(req.params.id);
    const scenarioId = Number(req.params.scenario_id);

    const assignment = assignments.find(
        a => a.studentId === studentId &&
             a.simulationId === scenarioId
    );

    const simulation = simulations.find(
        s => s.simulationId === scenarioId
    );

    if (!assignment || !simulation) {
        return res.status(404).json({
            status: 404,
            error_message: "Scenario not found."
        });
    }

    const scenarioAttempts = attempts
        .filter(a => a.studentId === studentId &&
                     a.simulationId === scenarioId)
        .map(a => ({
            attempt_id: a.attemptId
        }));

    res.json({
        status: 200,
        error_message: "",
        name: simulation.title,
        progress: assignment.status,
        max_grade: 10,
        duedate: assignment.deadline,
        startdata: assignment.availableDate,
        array: scenarioAttempts
    });
});

// Official API - Get all scenarios
router.get("/scenarios", (req, res) => {
    res.json({
        status: 200,
        error_message: "",
        array: simulations.map(s => ({
            scenario_id: s.simulationId,
            scenario_name: s.title
        }))
    });
});

// Official API - Get next question and submit answer
router.post("/questions/next", (req, res) => {

    const {
        scenario_id,
        current_question_id,
        answer_id,
        student_id,
        attempt_id
    } = req.body || {};

    const attempt = attempts.find(
        a => a.attemptId === attempt_id &&
             a.studentId === student_id &&
             a.simulationId === scenario_id
    );

    if (!attempt) {
        return res.status(404).json({
            status: 404,
            error_message: "Attempt not found."
        });
    }

    if (attempt.status === "completed") {
        return res.json({
            status: 200,
            error_message: "",
            finished: true,
            question_id: 0,
            question_text: "",
            array: []
        });
    }

    // Load the first question
    if (current_question_id === 0 && answer_id === 0) {

        const question = messages.find(
            m => m.simulationId === scenario_id
        );

        if (!question) {
            return res.status(404).json({
                status: 404,
                error_message: "Question not found."
            });
        }

        return res.json({
            status: 200,
            error_message: "",
            finished: false,
            question_id: question.messageId,
            question_text: question.content,
            array: responseOptions
                .filter(r => r.messageId === question.messageId)
                .map(r => ({
                    answer_id: r.responseOptionId,
                    answer_text: r.text
                }))
        });
    }

    // Record selected answer
    const question = messages.find(
        m => m.messageId === current_question_id &&
             m.simulationId === scenario_id
    );

    const option = responseOptions.find(
        r => r.responseOptionId === answer_id &&
             r.messageId === current_question_id
    );

    if (!question || !option) {
        return res.status(404).json({
            status: 404,
            error_message: "Question or answer not found."
        });
    }

    attempt.responses.push({
        messageId: current_question_id,
        responseOptionId: answer_id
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
        attemptId: attempt_id,
        studentId: student_id,
        simulationId: scenario_id,
        status: "completed",
        totalScore: attempt.currentScore,
        completedAt: new Date().toISOString()
    });

    res.json({
        status: 200,
        error_message: "",
        finished: true,
        question_id: 0,
        question_text: "",
        array: []
    });
});

// Official API - Get results graphic
router.post("/results/:scenario_id", (req, res) => {

    const scenarioId = Number(req.params.scenario_id);
    const { student_id, attempt_id } = req.body || {};

    const result = results.find(
        r => r.simulationId === scenarioId &&
             r.studentId === student_id &&
             r.attemptId === attempt_id
    );

    if (!result) {
        return res.status(404).json({
            status: 404,
            error_message: "Result not found."
        });
    }

    const graphic = `
        <svg xmlns="http://www.w3.org/2000/svg"
             width="500" height="200">
            <rect width="500" height="200"
                  rx="15" fill="#102d59"/>
            <text x="250" y="65" text-anchor="middle"
                  fill="white" font-size="24">
                Simulation Completed
            </text>
            <text x="250" y="135" text-anchor="middle"
                  fill="white" font-size="48">
                ${result.totalScore}/10
            </text>
        </svg>
    `;

    res.json({
        status: 200,
        error_message: "",
        graphic: Buffer.from(graphic).toString("base64")
    });
});

module.exports = router;