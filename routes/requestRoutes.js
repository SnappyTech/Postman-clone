const express = require('express');
const router = express.Router();
const requestController = require('../controllers/request.controller');

router.get('/collection/:collectionId', requestController.getRequestsByCollection);
router.get('/', requestController.getAllRequests);
router.get('/:id', requestController.getRequestById);
router.post('/', requestController.createRequest);
router.patch('/:id', requestController.updateRequest);
router.delete('/:id', requestController.deleteRequest);

router.get('/', (req, res) => {
 // console.log(" /api/requests route hit!");
  res.send("Route working");
});


module.exports = router;
