const express = require('express');
const router = express.Router();
const workspaceUsersController = require('../controllers/workspaceUsers.controller');

// List all users in a workspace
router.get('/:workspaceId/users', workspaceUsersController.getWorkspaceUsers);

// Add user to workspace
router.post('/:workspaceId/users', workspaceUsersController.addUserToWorkspace);

// Update user role
router.patch('/:workspaceId/users/:userId', workspaceUsersController.updateUserRole);

// Remove user from workspace
router.delete('/:workspaceId/users/:userId', workspaceUsersController.removeUserFromWorkspace);

module.exports = router;
