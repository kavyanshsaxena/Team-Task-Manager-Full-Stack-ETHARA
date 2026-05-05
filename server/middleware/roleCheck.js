const Project = require('../models/Project');

const roleCheck = (requiredRole = 'admin') => {
  return async (req, res, next) => {
    try {
      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        return res.status(400).json({ message: 'Project ID is required.' });
      }

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ message: 'Project not found.' });
      }

      const member = project.members.find(
        m => m.user.toString() === req.user._id.toString()
      );

      if (!member) {
        return res.status(403).json({ message: 'You are not a member of this project.' });
      }

      if (requiredRole === 'admin' && member.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required for this action.' });
      }

      req.project = project;
      req.memberRole = member.role;
      next();
    } catch (error) {
      res.status(500).json({ message: 'Server error checking permissions.' });
    }
  };
};

// Simple membership check (any role)
const memberCheck = roleCheck('member');
const adminCheck = roleCheck('admin');

module.exports = { roleCheck, memberCheck, adminCheck };
