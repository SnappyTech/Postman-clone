const db = require('../config/db');
const controller = require('../controllers/requestHistory.controller');
jest.mock('../config/db');

describe('Request History Controller', () => {
  let req, res;

  beforeEach(() => {
    req = { params: {}, body: {} };
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
  });

  afterEach(() => jest.clearAllMocks());

  test('getRequestHistory → returns history list', async () => {
    req.params.userId = 1;
    const mockData = [{ history_id: 1, user_id: 1 }];
    db.query.mockResolvedValue([mockData]);

    await controller.getRequestHistory(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'SELECT * FROM request_history WHERE user_id = ? ORDER BY executed_at DESC',
      [1]
    );
    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test('addRequestHistory → inserts a new record', async () => {
    req.body = {
      request_id: 10,
      user_id: 1,
      response_status: 200,
      response_body: '{"ok":true}',
    };
    db.query.mockResolvedValue([{ insertId: 5 }]);

    await controller.addRequestHistory(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'INSERT INTO request_history (request_id, user_id, executed_at, response_status, response_body) VALUES (?, ?, NOW(), ?, ?)',
      [10, 1, 200, '{"ok":true}']
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ message: 'History added', history_id: 5 });
  });

  test('deleteRequestHistory → deletes record successfully', async () => {
    req.params.id = 3;
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.deleteRequestHistory(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'DELETE FROM request_history WHERE history_id = ?',
      [3]
    );
    expect(res.json).toHaveBeenCalledWith({ message: 'History deleted successfully' });
  });

  test('deleteRequestHistory → returns 404 if not found', async () => {
    req.params.id = 99;
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.deleteRequestHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'History not found' });
  });
});
