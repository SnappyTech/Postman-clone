const db = require('../config/db');

// GET all requests of a collection
exports.getRequestsByCollection = async (req, res) => {
  const { collectionId } = req.params;
  try {
    const [results] = await db.query(
      'SELECT request_id, collection_id, created_by, name, method, url, headers, body, created_at, updated_at FROM requests WHERE collection_id = ?',
      [collectionId]
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// GET all requests
exports.getAllRequests = async (req, res) => {
  try {
    const [results] = await db.query('SELECT request_id, collection_id, created_by, name, method, url, headers, body, created_at, updated_at FROM requests');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET request by ID
exports.getRequestById = async (req, res) => {
  const { id } = req.params;
  try {
    const [results] = await db.query('SELECT request_id, collection_id, created_by, name, method, url, headers, body, created_at, updated_at FROM requests WHERE request_id = ?', [id]);
    if (results.length === 0) return res.status(404).json({ message: 'Request not found' });
    res.json(results[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE new request
exports.createRequest = async (req, res) => {
  const { collection_id, created_by, name, method, url, headers, body } = req.body;
  const sql = `
    INSERT INTO requests 
    (collection_id, created_by, name, method, url, headers, body) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`;
  try {
    const [result] = await db.query(sql, [
      collection_id,
      created_by,
      name,
      method || 'GET',
      url,
      JSON.stringify(headers || {}),
      body || null
    ]);
    res.status(201).json({ message: ' Request created', request_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE request (PATCH)
exports.updateRequest = async (req, res) => {
  const { id } = req.params;
  const { name, method, url, headers, body } = req.body;

  const sql = `
    UPDATE requests 
    SET name = COALESCE(?, name),
        method = COALESCE(?, method),
        url = COALESCE(?, url),
        headers = COALESCE(?, headers),
        body = COALESCE(?, body)
    WHERE request_id = ?`;

  try {
    const [result] = await db.query(sql, [
      name,
      method,
      url,
      headers ? JSON.stringify(headers) : null,
      body,
      id
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: ' Request updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE request
exports.deleteRequest = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM requests WHERE request_id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: ' Request deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
