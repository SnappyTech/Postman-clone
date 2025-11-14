const db = require("../config/db");

// GET all request history for a user
 
exports.getRequestHistory = async (req, res) => {
  const { userId } = req.params;

  try {
    const [results] = await db.query(
      `SELECT history_id, request_id, executed_by, url, method, 
              request_body, response_status, response_body, 
              executed_at, duration_ms 
       FROM request_history 
       WHERE executed_by = ? 
       ORDER BY executed_at DESC`,
      [userId]
    );

    res.json(results);
  } catch (err) {
    //console.error("Error fetching request history:", err.message);
    res.status(500).json({ error: err.message });
  }
};

// ADD new request history record
 
exports.addRequestHistory = async (req, res) => {
  const { 
    request_id, 
    user_id, 
    url, 
    method, 
    request_body,      
    response_status, 
    response_body, 
    duration_ms 
  } = req.body;

  // Validate required fields
  if (!user_id || !url) {
    return res.status(400).json({ error: "Missing user_id or url" });
  }

  try {
    await db.query(
      `INSERT INTO request_history 
       (request_id, executed_by, url, method, request_body, response_status, response_body, executed_at, duration_ms) 
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        request_id || null, 
        user_id, 
        url, 
        method, 
        request_body || null,  
        response_status, 
        response_body, 
        duration_ms
      ]
    );

    res.json({ message: "Request history added successfully" });
  } catch (error) {
    //console.error("Error saving request history:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// DELETE a specific history record
 
exports.deleteRequestHistory = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query(
      "DELETE FROM request_history WHERE history_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "History not found" });
    }

    res.json({ message: "History deleted successfully" });
  } catch (err) {
    //console.error("Error deleting history:", err.message);
    res.status(500).json({ error: err.message });
  }
};

/* UPDATE  a history record URL */
exports.updateRequestHistory = async (req, res) => {
  const { id } = req.params;
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "Missing URL field" });
  }

  try {
    const [result] = await db.query(
      "UPDATE request_history SET url = ? WHERE history_id = ?",
      [url, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "History not found" });
    }

    res.json({ message: "History renamed successfully" });
  } catch (err) {
    //console.error("Error updating history:", err.message);
    res.status(500).json({ error: err.message });
  }
};
