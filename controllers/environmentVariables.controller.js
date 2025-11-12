const db = require('../config/db');

// GET all variables in an environment
exports.getVariables = async (req, res) => {
  const { environmentId } = req.params;
  try {
    const [results] = await db.query(
      'SELECT * FROM environment_variables WHERE environment_id = ?',
      [environmentId]
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ADD variable
exports.addVariable = async (req, res) => {
  const { environmentId } = req.params;
  const { key, value } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO environment_variables (environment_id, `var_key`, `var_value`) VALUES (?, ?, ?)',
      [environmentId, key, value]
    );
    res.status(201).json({ message: 'Variable added', var_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE variable
exports.updateVariable = async (req, res) => {
  const { environmentId, varId } = req.params;
  const { key, value } = req.body;
  try {
    const [result] = await db.query(
      'UPDATE environment_variables SET `var_key` = COALESCE(?, `var_key`), `var_value` = COALESCE(?, `var_value`) WHERE var_id = ? AND environment_id = ?',
      [key, value, varId, environmentId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Variable not found' });
    res.json({ message: 'Variable updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE specific variable
exports.deleteVariable = async (req, res) => {
  const { environmentId, varId } = req.params;
  try {
    const [result] = await db.query(
      'DELETE FROM environment_variables WHERE var_id = ? AND environment_id = ?',
      [varId, environmentId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Variable not found' });
    res.json({ message: 'Variable deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE all variables for an environment
exports.deleteAllVariables = async (req, res) => {
  const { environmentId } = req.params;
  try {
    await db.query(
      'DELETE FROM environment_variables WHERE environment_id = ?',
      [environmentId]
    );
    res.json({ message: 'All variables deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
