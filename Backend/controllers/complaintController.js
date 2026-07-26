const Complaint = require('../models/Complaint');
const { getComplaintAnalysis } = require('./aiController');

const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

// @route POST /api/complaints
// @desc Add new complaint
const addComplaint = async (req, res) => {
  try {
    const { name, email, title, description, category, location } = req.body;
    const userId = req.user.id;

    if (!name || !email || !title || !description || !location) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, title, description, and location are required'
      });
    }

    // Run AI analysis automatically at submission time, so the result is
    // stored with the complaint instead of only existing when someone
    // happens to click "AI Analyze" in the UI.
    const { aiEnabled, analysis } = await getComplaintAnalysis({ title, description, category });

    const priority = VALID_PRIORITIES.includes(analysis.priority)
      ? analysis.priority
      : 'Low';

    const complaint = new Complaint({
      user: userId,
      name,
      email: email.toLowerCase(),
      title,
      description,
      category: category || 'Other',
      location,
      status: 'Pending',
      priority,
      aiAnalysis: {
        priority: analysis.priority,
        department: analysis.department,
        summary: analysis.summary,
        autoResponse: analysis.autoResponse,
        analyzedAt: new Date()
      }
    });

    await complaint.save();

    res.status(201).json({
      success: true,
      message: 'Complaint registered successfully',
      aiEnabled,
      complaint
    });

  } catch (error) {
    console.error('Add complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @route GET /api/complaints
// @desc Get all complaints (Admin) or user's own complaints
const getAllComplaints = async (req, res) => {
  try {
    const userRole = req.user.role;
    let complaints;

    if (userRole === 'admin') {
      complaints = await Complaint.find().sort({ createdAt: -1 });
    } else {
      complaints = await Complaint.find({ user: req.user.id }).sort({ createdAt: -1 });
    }

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route GET /api/complaints/:id
// @desc Get single complaint by ID
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Check if user is authorized (owner or admin)
    if (complaint.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this complaint'
      });
    }

    res.status(200).json({
      success: true,
      complaint
    });

  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route PUT /api/complaints/:id/status
// @desc Update complaint status (Admin only)
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    complaint.status = status;
    complaint.updatedAt = Date.now();
    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route DELETE /api/complaints/:id
// @desc Delete complaint (Admin only)
const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully'
    });

  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route GET /api/complaints/search?location=xxx
// @desc Search complaints by location
const searchByLocation = async (req, res) => {
  try {
    const { location } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Location parameter is required'
      });
    }

    const complaints = await Complaint.find({
      location: { $regex: location, $options: 'i' }
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error('Search by location error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route GET /api/complaints/my
// @desc Get logged-in user's complaints
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error('Get my complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  addComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
  searchByLocation,
  getMyComplaints
};
