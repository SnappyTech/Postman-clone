const express = require('express');
const router = express.Router();
const collectionUsersController = require('../controllers/collectionUsers.controller');

// List all users in a collection
router.get('/:collectionId/users', collectionUsersController.getCollectionUsers);

// Add user to collection
router.post('/:collectionId/users', collectionUsersController.addUserToCollection);

// Update user role
router.patch('/:collectionId/users/:userId', collectionUsersController.updateUserRole);

// Remove user from collection
router.delete('/:collectionId/users/:userId', collectionUsersController.removeUserFromCollection);

module.exports = router;
