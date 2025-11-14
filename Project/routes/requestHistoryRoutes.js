const express = require('express');
const router = express.Router();
const requestHistoryController = require('../controllers/requestHistory.controller');

router.get('/:userId', requestHistoryController.getRequestHistory);
router.post('/', requestHistoryController.addRequestHistory);
router.delete('/:id', requestHistoryController.deleteRequestHistory);
router.patch('/:id', requestHistoryController.updateRequestHistory);

module.exports = router;
