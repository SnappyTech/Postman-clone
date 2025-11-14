const db = require('../config/db');
const controller = require('../controllers/workspaceUsers.controller');

jest.mock('../config/db'); 

describe('WorkspaceUser Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {};
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  // getWorkspaceUsers
  test('should return all users for a workspace', async () => {
    req.params = { workspaceId: 1 };
    const mockResults = [
      { workspace_id: 1, user_id: 2, role: 'admin', email: 'test@example.com' },
    ];
    db.query.mockResolvedValue([mockResults]);

    await controller.getWorkspaceUsers(req, res);

    expect(db.query).toHaveBeenCalledWith(
      `SELECT wu.workspace_id, wu.user_id, wu.role, u.email
       FROM workspace_users wu
       JOIN users u ON wu.user_id = u.user_id
       WHERE wu.workspace_id = ?`,
      [1]
    );
    expect(res.json).toHaveBeenCalledWith(mockResults);
  });

  // addUserToWorkspace
  test('should add user to workspace successfully', async () => {
    req.params = { workspaceId: 1 };
    req.body = { user_id: 2, role: 'editor' };

    db.query
      .mockResolvedValueOnce([[]]) // no existing user
      .mockResolvedValueOnce([{ insertId: 10 }]);

    await controller.addUserToWorkspace(req, res);

    expect(db.query).toHaveBeenCalledTimes(2);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'User added to workspace',
    });
  });

  test('should return 400 if user already in workspace', async () => {
    req.params = { workspaceId: 1 };
    req.body = { user_id: 2, role: 'editor' };
    db.query.mockResolvedValueOnce([[{ user_id: 2 }]]); // user exists

    await controller.addUserToWorkspace(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'User already in workspace',
    });
  });

  // updateUserRole
  test('should update user role successfully', async () => {
    req.params = { workspaceId: 1, userId: 2 };
    req.body = { role: 'admin' };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.updateUserRole(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'UPDATE workspace_users SET role = ? WHERE workspace_id = ? AND user_id = ?',
      ['admin', 1, 2]
    );
    expect(res.json).toHaveBeenCalledWith({
      message: 'User role updated successfully',
    });
  });

  test('should return 404 if user not found during role update', async () => {
    req.params = { workspaceId: 1, userId: 2 };
    req.body = { role: 'viewer' };
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.updateUserRole(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: 'User not found in workspace',
    });
  });

  // removeUserFromWorkspace
  test('should remove user successfully', async () => {
    req.params = { workspaceId: 1, userId: 2 };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.removeUserFromWorkspace(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'DELETE FROM workspace_users WHERE workspace_id = ? AND user_id = ?',
      [1, 2]
    );
    expect(res.json).toHaveBeenCalledWith({
      message: 'User removed from workspace',
    });
  });

  test('should return 404 if user not found during delete', async () => {
    req.params = { workspaceId: 1, userId: 2 };
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.removeUserFromWorkspace(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: 'User not found in workspace',
    });
  });
});
