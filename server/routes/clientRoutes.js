
const express = require("express");
const router = express.Router();

// Temporary test endpoint
router.get("/health", (req, res) => {
    res.json({
        message: "Student Client API is working"
    });
});

module.exports = router;
