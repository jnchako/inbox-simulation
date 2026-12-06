
const express = require("express");
const path = require("path");

const clientRoutes = require("./routes/clientRoutes");
const facultyRoutes = require("./routes/facultyRoutes");

const app = express();
const PORT = 3000;

// JSON middleware
app.use(express.json());

// API routes
app.use("/v1", clientRoutes);
app.use("/", facultyRoutes);

// Frontend directories
app.use("/client", express.static(
    path.join(__dirname, "../student-client")
));

app.use("/faculty", express.static(
    path.join(__dirname, "../faculty-cms")
));


// Home endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Inbox Simulation API is running"
    });
});

// Health check
app.get("/health", (req, res) => {
    res.json({
        status: "healthy"
    });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
