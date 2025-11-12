const express = require('express');
const router = express.Router();
const environmentController = require('../controllers/environment.controller');

// Routes
router.get('/workspace/:workspaceId', environmentController.getAllEnvironments);
router.get('/:id', environmentController.getEnvironmentById);
router.post('/', environmentController.createEnvironment);
router.patch('/:id', environmentController.updateEnvironment);
router.delete('/:id', environmentController.deleteEnvironment);

module.exports = router;
