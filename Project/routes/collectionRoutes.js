const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collection.controller');

// Routes
router.get('/workspace/:workspace_id', collectionController.getCollectionsByWorkspace);
router.get('/', collectionController.getAllCollections);
router.get('/:id', collectionController.getCollectionById);
router.post('/', collectionController.createCollection);
router.patch('/:id', collectionController.updateCollection);
router.delete('/:id', collectionController.deleteCollection);

// Debug route
router.get('/', (req, res) => {
 // console.log("/api/collections route hit!");
  res.send("Collections route working");
});

module.exports = router;
