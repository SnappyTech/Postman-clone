const db = require('../config/db');

// GET all users in a workspace
exports.getWorkspaceUsers = async (req, res) => {
  const { workspaceId } = req.params;
  try {
    const [results] = await db.query(
      `SELECT wu.workspace_id, wu.user_id, wu.role_in_workspace, u.email
       FROM workspace_users wu
       JOIN users u ON wu.user_id = u.user_id
       WHERE wu.workspace_id = ?`,
      [workspaceId]
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ADD user to workspace
exports.addUserToWorkspace = async (req, res) => {
  const { workspaceId } = req.params;
  const { user_id, role_in_workspace } = req.body;

  try {
    const [existing] = await db.query(
      'SELECT * FROM workspace_users WHERE workspace_id = ? AND user_id = ?',
      [workspaceId, user_id]
    );
    if (existing.length > 0)
      return res.status(400).json({ message: 'User already in workspace' });

    await db.query(
      'INSERT INTO workspace_users (workspace_id, user_id, role_in_workspace, added_at) VALUES (?, ?, ?, NOW())',
      [workspaceId, user_id, role_in_workspace || 'viewer']
    );

    res.status(201).json({ message: 'User added to workspace' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE user role
exports.updateUserRole = async (req, res) => {
  const { workspaceId, userId } = req.params;
  const { role_in_workspace } = req.body;

  try {
    const [result] = await db.query(
      'UPDATE workspace_users SET role_in_workspace = ? WHERE workspace_id = ? AND user_id = ?',
      [role_in_workspace, workspaceId, userId]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'User not found in workspace' });

    res.json({ message: 'User role updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// REMOVE user from workspace
exports.removeUserFromWorkspace = async (req, res) => {
  const { workspaceId, userId } = req.params;
  try {
    const [result] = await db.query(
      'DELETE FROM workspace_users WHERE workspace_id = ? AND user_id = ?',
      [workspaceId, userId]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'User not found in workspace' });

    res.json({ message: 'User removed from workspace' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
