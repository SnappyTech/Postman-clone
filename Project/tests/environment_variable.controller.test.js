const db = require('../config/db');
const controller = require('../controllers/environmentVariables.controller');

jest.mock('../config/db'); 

describe('Environment Variable Controller', () => {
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

  // getVariables
  test('should return all variables for an environment', async () => {
    req.params = { environmentId: 1 };
    const mockResults = [
      { var_id: 1, key: 'API_KEY', value: '123', environment_id: 1 }
    ];
    db.query.mockResolvedValue([mockResults]);

    await controller.getVariables(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'SELECT * FROM environment_variables WHERE environment_id = ?',
      [1]
    );
    expect(res.json).toHaveBeenCalledWith(mockResults);
  });

  // addVariable
  test('should add a variable successfully', async () => {
    req.params = { environmentId: 1 };
    req.body = { key: 'BASE_URL', value: 'https://api.test.com' };
    db.query.mockResolvedValue([{ insertId: 10 }]);

    await controller.addVariable(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'INSERT INTO environment_variables (environment_id, `key`, `value`) VALUES (?, ?, ?)',
      [1, 'BASE_URL', 'https://api.test.com']
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Variable added',
      var_id: 10
    });
  });

  // updateVariable
  test('should update variable successfully', async () => {
    req.params = { environmentId: 1, varId: 2 };
    req.body = { key: 'API_KEY', value: '456' };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.updateVariable(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'UPDATE environment_variables SET `key` = COALESCE(?, `key`), `value` = COALESCE(?, `value`) WHERE var_id = ? AND environment_id = ?',
      ['API_KEY', '456', 2, 1]
    );
    expect(res.json).toHaveBeenCalledWith({
      message: 'Variable updated successfully'
    });
  });

  test('should return 404 if variable not found during update', async () => {
    req.params = { environmentId: 1, varId: 2 };
    req.body = { key: 'NEW_KEY', value: 'abc' };
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.updateVariable(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Variable not found' });
  });

  // deleteVariable
  test('should delete variable successfully', async () => {
    req.params = { environmentId: 1, varId: 2 };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.deleteVariable(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'DELETE FROM environment_variables WHERE var_id = ? AND environment_id = ?',
      [2, 1]
    );
    expect(res.json).toHaveBeenCalledWith({
      message: 'Variable deleted successfully'
    });
  });

  test('should return 404 if variable not found during delete', async () => {
    req.params = { environmentId: 1, varId: 2 };
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.deleteVariable(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Variable not found' });
  });
});
