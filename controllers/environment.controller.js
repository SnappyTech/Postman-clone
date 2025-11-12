const db = require('../config/db');

// GET all environments for a workspace
exports.getAllEnvironments = async (req, res) => {
  const { workspaceId } = req.params;
  try {
    const [results] = await db.query(
      'SELECT * FROM environments WHERE workspace_id = ?',
      [workspaceId]
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET environment by ID
exports.getEnvironmentById = async (req, res) => {
  const { id } = req.params;
  try {
    const [results] = await db.query('SELECT * FROM environments WHERE environment_id = ?', [id]);
    if (results.length === 0) return res.status(404).json({ message: 'Environment not found' });
    res.json(results[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE environment
exports.createEnvironment = async (req, res) => {
  const { name, workspace_id, created_by } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO environments (name, workspace_id, created_by) VALUES (?, ?, ?)',
      [name, workspace_id, created_by]
    );
    res.status(201).json({ message: 'Environment created', environment_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE environment
exports.updateEnvironment = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  try {
    const [result] = await db.query(
      'UPDATE environments SET name = COALESCE(?, name) WHERE environment_id = ?',
      [name, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Environment not found' });
    res.json({ message: 'Environment updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE environment
exports.deleteEnvironment = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM environments WHERE environment_id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Environment not found' });
    res.json({ message: 'Environment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
