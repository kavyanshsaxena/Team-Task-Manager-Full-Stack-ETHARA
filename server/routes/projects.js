const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const { adminCheck } = require('../middleware/roleCheck');
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember
} = require('../controllers/projectController');

const router = express.Router();

// All routes require authentication
router.use(auth);

router.get('/', getProjects);

router.post('/', [
  body('name').trim().notEmpty().withMessage('Project name is required')
], createProject);

router.get('/:id', getProject);

router.put('/:id', adminCheck, [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty')
], updateProject);

router.delete('/:id', adminCheck, deleteProject);

// Member management
router.post('/:id/members', adminCheck, addMember);
router.delete('/:id/members/:userId', adminCheck, removeMember);

module.exports = router;
