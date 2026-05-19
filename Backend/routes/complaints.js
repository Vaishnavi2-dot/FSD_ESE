const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  addComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
  searchByLocation,
  getMyComplaints
} = require('../controllers/complaintController');

// All routes require authentication
router.use(authMiddleware);

// Complaint routes
router.post('/complaints', addComplaint);
router.get('/complaints', getAllComplaints);
router.get('/complaints/my', getMyComplaints);
router.get('/complaints/search', searchByLocation);
router.get('/complaints/:id', getComplaintById);
router.put('/complaints/:id/status', updateComplaintStatus);
router.delete('/complaints/:id', deleteComplaint);

module.exports = router;