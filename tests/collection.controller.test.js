const db = require('../config/db');
const controller = require('../controllers/collection.controller');
jest.mock('../config/db'); 

describe('Collection Controller', () => {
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

  //  getAllCollections
  test('should return all collections', async () => {
    const mockResults = [{ id: 1, name: 'Test' }];
    db.query.mockResolvedValue([mockResults]);

    await controller.getAllCollections(req, res);

    expect(db.query).toHaveBeenCalledWith(
      'SELECT collection_id, workspace_id, name, description, created_by, created_at FROM collections'
    );
    expect(res.json).toHaveBeenCalledWith(mockResults);
  });

  //  getCollectionById
  test('should return a collection by ID', async () => {
    req.params = { id: 1 };
    const mockResults = [{ collection_id: 1, name: 'Test' }];
    db.query.mockResolvedValue([mockResults]);

    await controller.getCollectionById(req, res);

    expect(db.query).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(mockResults[0]);
  });

  test('should return 404 if collection not found', async () => {
    req.params = { id: 1 };
    db.query.mockResolvedValue([[]]);

    await controller.getCollectionById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Collection not found' });
  });

  // createCollection
  test('should create a new collection', async () => {
    req.body = { name: 'New', description: 'Test', created_by: 1 };
    db.query.mockResolvedValue([{ insertId: 10 }]);

    await controller.createCollection(req, res);

    expect(db.query).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Collection created',
      collection_id: 10
    });
  });

  // updateCollection
  test('should update collection successfully', async () => {
    req.params = { id: 1 };
    req.body = { name: 'Updated', description: 'New desc' };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.updateCollection(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'Collection updated successfully' });
  });

  test('should return 404 if update affects no rows', async () => {
    req.params = { id: 99 };
    req.body = {};
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.updateCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Collection not found' });
  });

  //  deleteCollection
  test('should delete collection successfully', async () => {
    req.params = { id: 1 };
    db.query.mockResolvedValue([{ affectedRows: 1 }]);

    await controller.deleteCollection(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'Collection deleted successfully' });
  });

  test('should return 404 if delete affects no rows', async () => {
    req.params = { id: 99 };
    db.query.mockResolvedValue([{ affectedRows: 0 }]);

    await controller.deleteCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Collection not found' });
  });
});
