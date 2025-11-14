const db = require('../config/db');
const controller = require('../controllers/environment.controller');
jest.mock('../config/db'); 

describe('Environment Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {};
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // getAllEnvironments
  test('should return all environments for a workspace', async () => {
    req.params = { workspaceId: 1 };
    const mockResults = [{ environment_id: 1, name: 'Env 1' }];
    db.query.mockResolvedValue([mockResults]);

    await controller.getAllEnvironments(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'SELECT * FROM environments WHERE workspace_id = ?',
      [1]
    );
    expect(res.json).toHaveBeenCalledWith(mockResults);
  });

  // getEnvironmentById
  test('should return environment by ID', async () => {
    req.params = { id: 1 };
    const mockResults = [{ environment_id: 1, name: 'Env 1' }];
    db.query.mockResolvedValue([mockResults]);

    await controller.getEnvironmentById(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'SELECT * FROM environments WHERE environment_id = ?',
      [1]
    );
    expect(res.json).toHaveBeenCalledWith(mockResults[0]);
  });

  test('should return 404 if environment not found', async () => {
    req.params = { id: 1 };
    db.query.mockResolvedValue([[]]);

    await controller.getEnvironmentById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Environment not found' });
  });

  //  createEnvironment
  test('should create a new environment', async () => {
    req.body = { name: 'New Env', workspace_id: 1, created_by: 2 };
    db.query.mockResolvedValue([{ insertId: 10 }]);

    await controller.createEnvironment(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'INSERT INTO environments (name, workspace_id, created_by) VALUES (?, ?, ?)',
      ['New Env', 1, 2]
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Environment created',
      environment_id: 10
    });
  });

  // updateEnvironment
  test('should update environment successfully', async () => {
    req.params = { id: 1 };
    req.body = { name: 'Updated Env' };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.updateEnvironment(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'UPDATE environments SET name = COALESCE(?, name) WHERE environment_id = ?',
      ['Updated Env', 1]
    );
    expect(res.json).toHaveBeenCalledWith({ message: 'Environment updated successfully' });
  });

  test('should return 404 if environment not found during update', async () => {
    req.params = { id: 1 };
    req.body = { name: 'Env' };
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.updateEnvironment(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Environment not found' });
  });

  // deleteEnvironment
  test('should delete environment successfully', async () => {
    req.params = { id: 1 };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.deleteEnvironment(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'DELETE FROM environments WHERE environment_id = ?',
      [1]
    );
    expect(res.json).toHaveBeenCalledWith({ message: 'Environment deleted successfully' });
  });

  test('should return 404 if environment not found during delete', async () => {
    req.params = { id: 1 };
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.deleteEnvironment(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Environment not found' });
  });
});
