const express = require('express');
const router = express.Router();
const workspaceController = require('../controllers/workspace.controller');

// Routes
router.get('/', workspaceController.getAllWorkspaces);
router.get('/user/:userId', workspaceController.getWorkspacesByUser);
router.get('/:id', workspaceController.getWorkspaceById);
router.post('/', workspaceController.createWorkspace);
router.patch('/:id', workspaceController.updateWorkspace);
router.delete('/:id', workspaceController.deleteWorkspace);

module.exports = router;
