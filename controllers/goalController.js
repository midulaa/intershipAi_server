const WeeklyGoal = require('../models/WeeklyGoal');
const User = require('../models/User');

// Create a new goal (Manager only)
const createGoal = async (req, res) => {
  try {
    const { title, description, deadline, assignedTo } = req.body;
    const createdBy = req.user.id;

    // Check if assigned user is an intern
    const intern = await User.findById(assignedTo);
    if (!intern || intern.role !== 'intern') {
      return res.status(400).json({ message: 'Invalid intern selected' });
    }

    const goal = new WeeklyGoal({
      title,
      description,
      deadline,
      assignedTo,
      createdBy
    });

    await goal.save();
    await goal.populate('assignedTo', 'name email');

    res.status(201).json({
      message: 'Goal created successfully',
      goal
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ message: 'Server error creating goal' });
  }
};

// Get all goals (Manager view)
const getAllGoals = async (req, res) => {
  try {
    const goals = await WeeklyGoal.find()
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(goals);
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ message: 'Server error fetching goals' });
  }
};

// Get goals assigned to intern
const getInternGoals = async (req, res) => {
  try {
    const internId = req.user.id;

    const goals = await WeeklyGoal.find({ assignedTo: internId })
      .populate('createdBy', 'name email')
      .sort({ deadline: 1 });

    res.json(goals);
  } catch (error) {
    console.error('Get intern goals error:', error);
    res.status(500).json({ message: 'Server error fetching intern goals' });
  }
};

// Get all interns (for goal assignment)
const getInterns = async (req, res) => {
  try {
    const interns = await User.find({ role: 'intern' })
      .select('name email')
      .sort({ name: 1 });

    res.json(interns);
  } catch (error) {
    console.error('Get interns error:', error);
    res.status(500).json({ message: 'Server error fetching interns' });
  }
};

// Update goal status
const updateGoalStatus = async (req, res) => {
  try {
    const { goalId } = req.params;
    const { status } = req.body;

    const goal = await WeeklyGoal.findByIdAndUpdate(
      goalId,
      { status },
      { new: true }
    ).populate('assignedTo', 'name email');

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    res.json({
      message: 'Goal status updated successfully',
      goal
    });
  } catch (error) {
    console.error('Update goal status error:', error);
    res.status(500).json({ message: 'Server error updating goal status' });
  }
};

module.exports = {
  createGoal,
  getAllGoals,
  getInternGoals,
  getInterns,
  updateGoalStatus
};