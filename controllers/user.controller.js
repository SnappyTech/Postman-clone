const db = require('../config/db');

// GET all users
exports.getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT user_id, full_name, email, role, created_at FROM users");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET user by ID
exports.getUserById = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT user_id, full_name, email, role, created_at FROM users WHERE user_id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE new user
exports.createUser = async (req, res) => {
  const { full_name, email, role } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO users (full_name, email, role) VALUES (?, ?, ?)",
      [full_name, email, role || 'user']
    );
    res.status(201).json({ message: "User created", user_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE user
exports.updateUser = async (req, res) => {
  const { full_name, email, role } = req.body;
  try {
    const [result] = await db.query(
      `UPDATE users 
       SET full_name = COALESCE(?, full_name),
           email = COALESCE(?, email),
           role = COALESCE(?, role)
       WHERE user_id = ?`,
      [full_name, email, role, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE user
exports.deleteUser = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM users WHERE user_id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

