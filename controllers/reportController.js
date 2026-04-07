const Report = require('../models/Report');
const WeeklyGoal = require('../models/WeeklyGoal');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    // Allow images and documents
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and documents are allowed'));
    }
  }
});

// Submit a report (Intern only)
const submitReport = async (req, res) => {
  try {
    const { goalId, content, hoursWorked, projectLink } = req.body;
    const internId = req.user.id;
    const file = req.file;

    // Check if goal exists and belongs to the intern
    const goal = await WeeklyGoal.findOne({ 
      _id: goalId, 
      assignedTo: internId 
    });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found or not assigned to you' });
    }

    // Check if report already exists for this goal
    const existingReport = await Report.findOne({ goalId, internId });
    if (existingReport) {
      // If report exists and is not approved, allow updating it
      if (existingReport.status === 'needs_revision' || existingReport.status === 'pending') {
        existingReport.content = content;
        existingReport.hoursWorked = hoursWorked;
        existingReport.projectLink = projectLink || '';
        if (file) {
          existingReport.fileName = file.originalname;
          existingReport.filePath = file.path;
        }
        existingReport.status = 'pending';
        existingReport.submittedAt = new Date();
        await existingReport.save();
        await existingReport.populate('goalId', 'title description deadline');
        
        return res.json({
          message: 'Report updated and resubmitted successfully',
          report: existingReport
        });
      } else {
        return res.status(400).json({ message: 'Report already submitted and approved for this goal' });
      }
    }

    const reportData = {
      goalId,
      internId,
      content,
      hoursWorked,
      projectLink: projectLink || ''
    };

    if (file) {
      reportData.fileName = file.originalname;
      reportData.filePath = file.path;
    }

    const report = new Report(reportData);
    await report.save();

    // Update goal status to in_progress
    await WeeklyGoal.findByIdAndUpdate(goalId, { status: 'in_progress' });

    await report.populate('goalId', 'title description deadline');

    res.status(201).json({
      message: 'Report submitted successfully',
      report
    });
  } catch (error) {
    console.error('Submit report error:', error);
    res.status(500).json({ message: 'Server error submitting report' });
  }
};

// Get all reports (Manager view)
const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('goalId', 'title description deadline')
      .populate('internId', 'name email')
      .sort({ submittedAt: -1 });

    res.json(reports);
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Server error fetching reports' });
  }
};

// Get intern's reports
const getInternReports = async (req, res) => {
  try {
    const internId = req.user.id;

    const reports = await Report.find({ internId })
      .populate('goalId', 'title description deadline')
      .sort({ submittedAt: -1 });

    res.json(reports);
  } catch (error) {
    console.error('Get intern reports error:', error);
    res.status(500).json({ message: 'Server error fetching intern reports' });
  }
};

// Update report (approve or add feedback for managers, or update content for interns)
const updateReport = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status, feedback, content, hoursWorked, projectLink } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;
    const file = req.file;

    const report = await Report.findById(reportId)
      .populate('goalId', 'title description deadline')
      .populate('internId', 'name email');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    const updateData = {};

    // If intern is updating their own report
    if (userRole === 'intern' && report.internId._id.toString() === userId) {
      if (content !== undefined) updateData.content = content;
      if (hoursWorked !== undefined) updateData.hoursWorked = hoursWorked;
      if (projectLink !== undefined) updateData.projectLink = projectLink;
      if (file) {
        updateData.fileName = file.originalname;
        updateData.filePath = file.path;
      }
      if (status !== undefined) updateData.status = status;
      // Reset feedback when intern resubmits
      if (content !== undefined || hoursWorked !== undefined || projectLink !== undefined || file) {
        updateData.status = 'pending';
        updateData.submittedAt = new Date();
      }
    }
    // If manager is reviewing the report
    else if (userRole === 'manager') {
      if (status) updateData.status = status;
      if (feedback) updateData.feedback = feedback;
    }
    else {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedReport = await Report.findByIdAndUpdate(
      reportId,
      updateData,
      { new: true }
    )
      .populate('goalId', 'title description deadline')
      .populate('internId', 'name email');

    // If approved, update goal status to completed
    if (status === 'approved') {
      await WeeklyGoal.findByIdAndUpdate(updatedReport.goalId._id, { status: 'completed' });
    }
    // If report is resubmitted, update goal status to in_progress
    else if (userRole === 'intern' && (content !== undefined || hoursWorked !== undefined || projectLink !== undefined || file)) {
      await WeeklyGoal.findByIdAndUpdate(updatedReport.goalId._id, { status: 'in_progress' });
    }

    res.json({
      message: 'Report updated successfully',
      report: updatedReport
    });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({ message: 'Server error updating report' });
  }
};

module.exports = {
  submitReport,
  getAllReports,
  getInternReports,
  updateReport,
  upload // Export multer upload middleware
};