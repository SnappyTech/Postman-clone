const db = require('../config/db');
const requestController = require('../controllers/request.controller'); // adjust path if needed
jest.mock('../config/db'); 

// Helper to mock req/res
const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Request Controller', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // ---------------- GET ALL ----------------
  test('getAllRequests should return all requests', async () => {
    const mockResults = [{ request_id: 1, name: 'Test Request' }];
    db.query.mockResolvedValueOnce([mockResults]);

    const req = {};
    const res = mockResponse();

    await requestController.getAllRequests(req, res);

    expect(db.query).toHaveBeenCalledWith(
      expect.stringContaining('SELECT request_id'),
    );
    expect(res.json).toHaveBeenCalledWith(mockResults);
  });

  test('getAllRequests should handle DB errors', async () => {
    db.query.mockRejectedValueOnce(new Error('DB error'));
    const req = {};
    const res = mockResponse();

    await requestController.getAllRequests(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'DB error' });
  });

  // ---------------- GET BY ID ----------------
  test('getRequestById should return request if found', async () => {
    const mockResults = [{ request_id: 1, name: 'Test Request' }];
    db.query.mockResolvedValueOnce([mockResults]);

    const req = { params: { id: 1 } };
    const res = mockResponse();

    await requestController.getRequestById(req, res);

    expect(res.json).toHaveBeenCalledWith(mockResults[0]);
  });

  test('getRequestById should return 404 if not found', async () => {
    db.query.mockResolvedValueOnce([[]]);
    const req = { params: { id: 99 } };
    const res = mockResponse();

    await requestController.getRequestById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Request not found' });
  });

  // ---------------- CREATE ----------------
  test('createRequest should insert and return 201', async () => {
    db.query.mockResolvedValueOnce([{ insertId: 123 }]);
    const req = {
      body: {
        collection_id: 1,
        created_by: 1,
        name: 'Test Req',
        method: 'POST',
        url: 'https://example.com',
        headers: {},
        body: '{}',
      },
    };
    const res = mockResponse();

    await requestController.createRequest(req, res);

    expect(db.query).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: ' Request created',
      request_id: 123,
    });
  });

  // ---------------- UPDATE ----------------
  test('updateRequest should update and return success', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const req = {
      params: { id: 1 },
      body: { name: 'Updated Name' },
    };
    const res = mockResponse();

    await requestController.updateRequest(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: ' Request updated successfully' });
  });

  test('updateRequest should return 404 if not found', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    const req = { params: { id: 99 }, body: {} };
    const res = mockResponse();

    await requestController.updateRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Request not found' });
  });

  // ---------------- DELETE ----------------
  test('deleteRequest should delete successfully', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const req = { params: { id: 1 } };
    const res = mockResponse();

    await requestController.deleteRequest(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: ' Request deleted successfully' });
  });

  test('deleteRequest should return 404 if not found', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    const req = { params: { id: 99 } };
    const res = mockResponse();

    await requestController.deleteRequest(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Request not found' });
  });
});
