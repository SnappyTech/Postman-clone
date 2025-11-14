const db = require('../config/db');
const workspaceController = require('../controllers/workspace.controller'); // adjust path if needed

jest.mock('../config/db'); 

// Helper to mock Express req/res
const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Workspace Controller', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // ---------------- GET ALL ----------------
  test('getAllWorkspaces should return all workspaces', async () => {
    const mockResults = [{ workspace_id: 1, name: 'Test Workspace' }];
    db.query.mockResolvedValueOnce([mockResults]);

    const req = {};
    const res = mockResponse();

    await workspaceController.getAllWorkspaces(req, res);

    expect(db.query).toHaveBeenCalledWith('SELECT * FROM workspaces');
    expect(res.json).toHaveBeenCalledWith(mockResults);
  });

  test('getAllWorkspaces should handle DB errors', async () => {
    db.query.mockRejectedValueOnce(new Error('DB error'));
    const req = {};
    const res = mockResponse();

    await workspaceController.getAllWorkspaces(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'DB error' });
  });

  // ---------------- GET BY ID ----------------
  test('getWorkspaceById should return workspace if found', async () => {
    const mockResults = [{ workspace_id: 1, name: 'Workspace 1' }];
    db.query.mockResolvedValueOnce([mockResults]);

    const req = { params: { id: 1 } };
    const res = mockResponse();

    await workspaceController.getWorkspaceById(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'SELECT * FROM workspaces WHERE workspace_id = ?',
      [1]
    );
    expect(res.json).toHaveBeenCalledWith(mockResults[0]);
  });

  test('getWorkspaceById should return 404 if not found', async () => {
    db.query.mockResolvedValueOnce([[]]);

    const req = { params: { id: 999 } };
    const res = mockResponse();

    await workspaceController.getWorkspaceById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Workspace not found' });
  });

  // ---------------- CREATE ----------------
  test('createWorkspace should insert and return 201', async () => {
    db.query.mockResolvedValueOnce([{ insertId: 123 }]);
    const req = {
      body: { name: 'New Workspace', description: 'desc', created_by: 1 },
    };
    const res = mockResponse();

    await workspaceController.createWorkspace(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'INSERT INTO workspaces (name, description, created_by) VALUES (?, ?, ?)',
      ['New Workspace', 'desc', 1]
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Workspace created',
      workspace_id: 123,
    });
  });

  test('createWorkspace should handle DB errors', async () => {
    db.query.mockRejectedValueOnce(new Error('Insert failed'));
    const req = { body: { name: 'Bad', created_by: 1 } };
    const res = mockResponse();

    await workspaceController.createWorkspace(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Insert failed' });
  });

  // ---------------- UPDATE ----------------
  test('updateWorkspace should update successfully', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const req = { params: { id: 1 }, body: { name: 'Updated' } };
    const res = mockResponse();

    await workspaceController.updateWorkspace(req, res);

    expect(res.json).toHaveBeenCalledWith({
      message: 'Workspace updated successfully',
    });
  });

  test('updateWorkspace should return 404 if not found', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    const req = { params: { id: 999 }, body: {} };
    const res = mockResponse();

    await workspaceController.updateWorkspace(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Workspace not found',
    });
  });

  // ---------------- DELETE ----------------
  test('deleteWorkspace should delete successfully', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const req = { params: { id: 1 } };
    const res = mockResponse();

    await workspaceController.deleteWorkspace(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'DELETE FROM workspaces WHERE workspace_id = ?',
      [1]
    );
    expect(res.json).toHaveBeenCalledWith({
      message: 'Workspace deleted successfully',
    });
  });

  test('deleteWorkspace should return 404 if not found', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    const req = { params: { id: 999 } };
    const res = mockResponse();

    await workspaceController.deleteWorkspace(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Workspace not found',
    });
  });
});
