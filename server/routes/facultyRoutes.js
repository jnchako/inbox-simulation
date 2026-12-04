
const express = require("express");
const router = express.Router();

// Temporary test endpoint
router.get("/faculty/health", (req, res) => {
    res.json({
        message: "Faculty CMS API is working"
    });
});

module.exports = router;
