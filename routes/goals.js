const express = require('express');
const router = express.Router();
const { 
  createGoal, 
  getAllGoals, 
  getInternGoals, 
  updateGoalStatus 
} = require('../controllers/goalController');
const { auth, requireManager, requireIntern } = require('../middleware/auth');

// POST /api/goals - Create goal (Manager only)
router.post('/', auth, requireManager, createGoal);

// GET /api/goals - Get all goals (Manager only)
router.get('/', auth, requireManager, getAllGoals);

// GET /api/goals/intern - Get intern's assigned goals (Intern only)
router.get('/intern', auth, requireIntern, getInternGoals);

// PUT /api/goals/:goalId - Update goal status
router.put('/:goalId', auth, updateGoalStatus);

module.exports = router;