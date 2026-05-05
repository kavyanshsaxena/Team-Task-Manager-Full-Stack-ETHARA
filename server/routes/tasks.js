const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getDashboard
} = require('../controllers/taskController');

const router = express.Router();

router.use(auth);

// Dashboard (must be before /:id routes)
router.get('/dashboard', getDashboard);

// Project-scoped task routes
router.get('/project/:projectId', getTasks);

router.post('/project/:projectId', [
  body('title').trim().notEmpty().withMessage('Task title is required')
], createTask);

// Task-specific routes
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
