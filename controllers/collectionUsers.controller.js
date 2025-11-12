const db = require('../config/db');

// GET all users in a collection
exports.getCollectionUsers = async (req, res) => {
  const { collectionId } = req.params;
  try {
    const [results] = await db.query(
      `SELECT cu.collection_id, cu.user_id, cu.role, u.email 
       FROM collection_users cu
       JOIN users u ON cu.user_id = u.user_id
       WHERE cu.collection_id = ?`,
      [collectionId]
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ADD user to collection
exports.addUserToCollection = async (req, res) => {
  const { collectionId } = req.params;
  const { user_id, role } = req.body;

  try {
    // Check if user is already added
    const [existing] = await db.query(
      'SELECT * FROM collection_users WHERE collection_id = ? AND user_id = ?',
      [collectionId, user_id]
    );
    if (existing.length > 0)
      return res.status(400).json({ message: 'User already in collection' });

    const [result] = await db.query(
      'INSERT INTO collection_users (collection_id, user_id, permission) VALUES (?, ?, ?)',
[collectionId, user_id, role || 'read']
    );
    res.status(201).json({ message: 'User added to collection' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE user role in collection
exports.updateUserRole = async (req, res) => {
  const { collectionId, userId } = req.params;
  const { role } = req.body;

  try {
    const [result] = await db.query(
      'UPDATE collection_users SET permission = ? WHERE collection_id = ? AND user_id = ?'
      [role, collectionId, userId]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'User not found in collection' });
    res.json({ message: 'User role updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// REMOVE user from collection
exports.removeUserFromCollection = async (req, res) => {
  const { collectionId, userId } = req.params;

  try {
    const [result] = await db.query(
      'DELETE FROM collection_users WHERE collection_id = ? AND user_id = ?',
      [collectionId, userId]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'User not found in collection' });
    res.json({ message: 'User removed from collection' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
