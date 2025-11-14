const db = require('../config/db');
const controller = require('../controllers/collectionUsers.controller');

jest.mock('../config/db'); // mock DB

describe('Collection Users Controller', () => {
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

  // ---------------- GET COLLECTION USERS ----------------
  test('getCollectionUsers should return users for a collection', async () => {
    req.params = { collectionId: 1 };
    const mockResults = [{ user_id: 1, email: 'test@example.com', role: 'editor' }];
    db.query.mockResolvedValue([mockResults]);

    await controller.getCollectionUsers(req, res);

    expect(db.query).toHaveBeenCalledWith(
      expect.stringContaining('SELECT cu.collection_id'),
      [1]
    );
    expect(res.json).toHaveBeenCalledWith(mockResults);
  });

  test('getCollectionUsers should handle DB errors', async () => {
    req.params = { collectionId: 1 };
    db.query.mockRejectedValue(new Error('DB error'));

    await controller.getCollectionUsers(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'DB error' });
  });

  // ---------------- ADD USER TO COLLECTION ----------------
  test('addUserToCollection should add a new user', async () => {
    req.params = { collectionId: 1 };
    req.body = { user_id: 2, role: 'editor' };

    db.query
      .mockResolvedValueOnce([[]]) // user not existing
      .mockResolvedValueOnce([{ insertId: 10 }]); // insert result

    await controller.addUserToCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ message: 'User added to collection' });
  });

  test('addUserToCollection should return 400 if user already exists', async () => {
    req.params = { collectionId: 1 };
    req.body = { user_id: 2, role: 'editor' };
    db.query.mockResolvedValueOnce([[{ user_id: 2 }]]); // existing user

    await controller.addUserToCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'User already in collection' });
  });

  test('addUserToCollection should handle DB errors', async () => {
    req.params = { collectionId: 1 };
    req.body = { user_id: 2 };
    db.query.mockRejectedValueOnce(new Error('DB error'));

    await controller.addUserToCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'DB error' });
  });

  // ---------------- UPDATE USER ROLE ----------------
  test('updateUserRole should update role successfully', async () => {
    req.params = { collectionId: 1, userId: 2 };
    req.body = { role: 'editor' };
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

    await controller.updateUserRole(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'User role updated successfully' });
  });

  test('updateUserRole should return 404 if user not found', async () => {
    req.params = { collectionId: 1, userId: 2 };
    req.body = { role: 'editor' };
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);

    await controller.updateUserRole(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found in collection' });
  });

  // ---------------- REMOVE USER FROM COLLECTION ----------------
  test('removeUserFromCollection should delete successfully', async () => {
    req.params = { collectionId: 1, userId: 2 };
    db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

    await controller.removeUserFromCollection(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'User removed from collection' });
  });

  test('removeUserFromCollection should return 404 if user not found', async () => {
    req.params = { collectionId: 1, userId: 2 };
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);

    await controller.removeUserFromCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found in collection' });
  });

  test('removeUserFromCollection should handle DB errors', async () => {
    req.params = { collectionId: 1, userId: 2 };
    db.query.mockRejectedValueOnce(new Error('DB error'));

    await controller.removeUserFromCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'DB error' });
  });
});
