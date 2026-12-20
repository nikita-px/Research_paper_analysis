const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { checkDuplicateComplaint } = require('../utils/ai');

// Middleware to check if user is a student
const isStudent = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'student') {
      return res.status(403).json({ error: 'Access denied: Students only' });
    }
    req.userDetails = user;
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Middleware to check if user is an admin
const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied: Admins only' });
    }
    req.userDetails = user;
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route   POST api/complaints/check-duplicate
// @desc    Check for duplicate complaints in the same department
// @access  Private (Student)
router.post('/check-duplicate', auth, isStudent, async (req, res) => {
  try {
    const { description, department } = req.body;
    if (!description || !department) {
      return res.status(400).json({ error: 'Description and department are required' });
    }

    const result = await checkDuplicateComplaint(description, department);
    
    // If it is a duplicate, fetch the details of that complaint to show to the student
    let duplicateDetails = null;
    if (result.isDuplicate && result.duplicateComplaintId) {
      duplicateDetails = await Complaint.findById(result.duplicateComplaintId);
    }

    res.json({
      isDuplicate: result.isDuplicate,
      similarityScore: result.similarityScore,
      explanation: result.explanation,
      duplicateDetails
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   POST api/complaints
// @desc    Submit a new complaint
// @access  Private (Student)
router.post('/', auth, isStudent, async (req, res) => {
  try {
    const { department, title, description } = req.body;
    if (!department || !title || !description) {
      return res.status(400).json({ error: 'Department, title, and description are required' });
    }

    const newComplaint = new Complaint({
      student: req.user.id,
      studentName: req.userDetails.name,
      department,
      title,
      description
    });

    const complaint = await newComplaint.save();
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET api/complaints/student
// @desc    Get all complaints submitted by the logged-in student
// @access  Private (Student)
router.get('/student', auth, isStudent, async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user.id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET api/complaints/department
// @desc    Get all complaints in the logged-in admin's department
// @access  Private (Admin)
router.get('/department', auth, isAdmin, async (req, res) => {
  try {
    const departmentName = req.userDetails.department;
    if (!departmentName) {
      return res.status(400).json({ error: 'No department associated with this administrator' });
    }

    const complaints = await Complaint.find({ department: departmentName }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   PUT api/complaints/:id/status
// @desc    Update complaint status
// @access  Private (Admin)
router.put('/:id/status', auth, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'In Progress', 'Resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    let complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    // Verify it is the admin's department
    if (complaint.department !== req.userDetails.department) {
      return res.status(401).json({ error: 'Not authorized for this department' });
    }

    complaint.status = status;
    await complaint.save();
    
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   PUT api/complaints/:id/feedback
// @desc    Submit rating and comment for resolved complaints
// @access  Private (Student)
router.put('/:id/feedback', auth, isStudent, async (req, res) => {
  try {
    const { rating, feedback } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    let complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    // Check if user is the student who filed the complaint
    if (complaint.student.toString() !== req.user.id) {
      return res.status(401).json({ error: 'User not authorized' });
    }

    // Verify status is Resolved
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ error: 'Feedback can only be submitted for resolved complaints' });
    }

    complaint.rating = rating;
    complaint.feedback = feedback || '';
    
    await complaint.save();
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
