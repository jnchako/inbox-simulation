const express = require("express");
const router = express.Router();

const { students, simulations, results } = require("../data");

// Faculty health check
router.get("/faculty/health", (req, res) => {
    res.json({
        message: "Faculty CMS API is working"
    });
});

// Get simulation results
router.get("/simulations/:simulationId/results", (req, res) => {

    const simulationId = Number(req.params.simulationId);

    const simulation = simulations.find(
        s => s.simulationId === simulationId
    );

    if (!simulation) {
        return res.status(404).json({
            message: "Simulation not found."
        });
    }

    const simulationResults = results
        .filter(r => r.simulationId === simulationId)
        .map(r => {
            const student = students.find(
                s => s.studentId === r.studentId
            );

            return {
                studentId: r.studentId,
                studentName: student ? student.name : "Unknown",
                attemptId: r.attemptId,
                status: r.status,
                totalScore: r.totalScore,
                completedAt: r.completedAt
            };
        });

    res.status(200).json(simulationResults);
});

// Create simulation
router.post("/simulations", (req, res) => {

    const { title, description, status, createdBy } = req.body;

    if (!title || !description || !status || !createdBy) {
        return res.status(400).json({
            message: "Missing required fields."
        });
    }

    const newSimulation = {
        simulationId: Math.max(
            0, ...simulations.map(s => s.simulationId)
        ) + 1,
        title,
        description,
        status,
        createdBy
    };

    simulations.push(newSimulation);

    res.status(201).json(newSimulation);
});

module.exports = router;