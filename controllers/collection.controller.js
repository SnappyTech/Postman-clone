const db = require('../config/db');

// GET all collections for a workspace
exports.getCollectionsByWorkspace = async (req, res) => {
  const { workspace_id } = req.params;
  try {
    const [results] = await db.query(
      'SELECT collection_id, workspace_id, name, description, created_by, created_at FROM collections WHERE workspace_id = ?',
      [workspace_id]
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// GET all collections
exports.getAllCollections = async (req, res) => {
  try {
    const [results] = await db.query('SELECT collection_id, workspace_id, name, description, created_by, created_at FROM collections');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET collection by ID
exports.getCollectionById = async (req, res) => {
  const { id } = req.params;
  try {
    const [results] = await db.query('SELECT collection_id, workspace_id, name, description, created_by, created_at FROM collections WHERE collection_id = ?', [id]);
    if (results.length === 0) return res.status(404).json({ message: 'Collection not found' });
    res.json(results[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE new collection
exports.createCollection = async (req, res) => {
  const { workspace_id, name, description, created_by } = req.body;

  // Basic validation
  if (!workspace_id || !name || !created_by) {
    return res
      .status(400)
      .json({ message: 'workspace_id, name, and created_by are required' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO collections (workspace_id, name, description, created_by) VALUES (?, ?, ?, ?)',
      [workspace_id, name, description || null, created_by]
    );

    res.status(201).json({
      message: 'Collection created successfully',
      collection_id: result.insertId,
      workspace_id
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// UPDATE collection
exports.updateCollection = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  try {
    const [result] = await db.query(
      'UPDATE collections SET name = COALESCE(?, name), description = COALESCE(?, description) WHERE collection_id = ?',
      [name, description, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Collection not found' });
    res.json({ message: 'Collection updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE collection
exports.deleteCollection = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM collections WHERE collection_id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Collection not found' });
    res.json({ message: 'Collection deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
