
const express = require("express");

const app = express();
const PORT = 3000;

// Allow the server to receive JSON requests
app.use(express.json());

// Home endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Inbox Simulation API is running"
    });
});

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy"
    });
});

// Start the server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
