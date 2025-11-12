const db = require('../config/db');

// GET workspaces for a specific user
exports.getWorkspacesByUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const [results] = await db.query(
      'SELECT * FROM workspaces WHERE owner_id = ?',
      [userId]
    );

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET all workspaces
exports.getAllWorkspaces = async (req, res) => {
  try {
    const [results] = await db.query('SELECT * FROM workspaces');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET workspace by ID
exports.getWorkspaceById = async (req, res) => {
  const { id } = req.params;
  try {
    const [results] = await db.query('SELECT * FROM workspaces WHERE workspace_id = ?', [id]);
    if (results.length === 0) return res.status(404).json({ message: 'Workspace not found' });
    res.json(results[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE workspace
exports.createWorkspace = async (req, res) => {
  const { name, owner_id, visibility } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO workspaces (name, owner_id, visibility) VALUES (?, ?, ?)',
      [name, owner_id, visibility || 'private']
    );
    res.status(201).json({ message: 'Workspace created', workspace_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE workspace (only name and visibility)
exports.updateWorkspace = async (req, res) => {
  const { id } = req.params;
  const { name, visibility } = req.body;
  try {
    const [result] = await db.query(
      'UPDATE workspaces SET name = COALESCE(?, name), visibility = COALESCE(?, visibility) WHERE workspace_id = ?',
      [name, visibility, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Workspace not found' });
    res.json({ message: 'Workspace updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE workspace with cascade delete
exports.deleteWorkspace = async (req, res) => {
  const { id } = req.params;
  
  try {
    // Start transaction
    await db.query('START TRANSACTION');

    //console.log(`Deleting workspace ${id} and all related data...`);

    // 1. Delete all environment variables in this workspace's environments
    await db.query(`
      DELETE ev FROM environment_variables ev
      INNER JOIN environments e ON ev.environment_id = e.environment_id
      WHERE e.workspace_id = ?
    `, [id]);
    //console.log('Environment variables deleted');

    // 2. Delete all environments
    await db.query('DELETE FROM environments WHERE workspace_id = ?', [id]);
    //console.log('Environments deleted');

    // 3. Delete all requests in this workspace's collections
    await db.query(`
      DELETE r FROM requests r
      INNER JOIN collections c ON r.collection_id = c.collection_id
      WHERE c.workspace_id = ?
    `, [id]);
    //console.log(' Requests deleted');

    // 4. Delete all collection_users
    await db.query(`
      DELETE cu FROM collection_users cu
      INNER JOIN collections c ON cu.collection_id = c.collection_id
      WHERE c.workspace_id = ?
    `, [id]);
    //console.log(' Collection users deleted');

    // 5. Delete all collections
    await db.query('DELETE FROM collections WHERE workspace_id = ?', [id]);
    //console.log('Collections deleted');

    // 6. Delete workspace_users
    await db.query('DELETE FROM workspace_users WHERE workspace_id = ?', [id]);
    //console.log('Workspace users deleted');

    // 7. Delete the workspace itself
    const [result] = await db.query('DELETE FROM workspaces WHERE workspace_id = ?', [id]);

    if (result.affectedRows === 0) {
      await db.query('ROLLBACK');
      return res.status(404).json({ message: 'Workspace not found' });
    }
    //console.log(' Workspace deleted');

    // Commit transaction
    await db.query('COMMIT');
    //console.log('All data deleted successfully');

    res.json({ message: 'Workspace and all related data deleted successfully' });
  } catch (err) {
    await db.query('ROLLBACK');
    //console.error('Error deleting workspace:', err);
    res.status(500).json({ error: err.message });
  }
};
