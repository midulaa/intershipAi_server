const express = require('express');
const router = express.Router();
const { getInterns } = require('../controllers/goalController');
const { auth, requireManager } = require('../middleware/auth');

// GET /api/users/interns - Get all interns (Manager only)
router.get('/interns', auth, requireManager, getInterns);

module.exports = router;