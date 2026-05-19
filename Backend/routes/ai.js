const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { analyzeComplaint, generateSummary } = require('../controllers/aiController');

router.use(authMiddleware);

// AI Complaint Analysis Routes
router.post('/ai/analyze', analyzeComplaint);
router.post('/ai/summary', generateSummary);

module.exports = router;