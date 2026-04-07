const express = require('express');
const router = express.Router();
const { 
  submitReport, 
  getAllReports, 
  getInternReports,
  updateReport,
  upload
} = require('../controllers/reportController');
const { auth, requireManager, requireIntern } = require('../middleware/auth');

// POST /api/reports - Submit report (Intern only)
router.post('/', auth, requireIntern, upload.single('file'), submitReport);

// GET /api/reports - Get all reports (Manager only)
router.get('/', auth, requireManager, getAllReports);

// GET /api/reports/intern - Get intern's reports (Intern only)
router.get('/intern', auth, requireIntern, getInternReports);

// PUT /api/reports/:reportId - Update report (Manager for review, Intern for resubmission)
router.put('/:reportId', auth, upload.single('file'), updateReport);

module.exports = router;