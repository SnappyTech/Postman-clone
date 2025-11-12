const express = require('express');
const router = express.Router();
const envVarController = require('../controllers/environmentVariables.controller');

// Get all variables in an environment
router.get('/:environmentId/variables', envVarController.getVariables);

// Add variable
router.post('/:environmentId/variables', envVarController.addVariable);

// Delete ALL variables (BEFORE specific delete)
router.delete('/:environmentId/variables', envVarController.deleteAllVariables);

// Update specific variable
router.patch('/:environmentId/variables/:varId', envVarController.updateVariable);

// Delete specific variable
router.delete('/:environmentId/variables/:varId', envVarController.deleteVariable);

module.exports = router;
