const db = require('../config/db');
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/user.controller');

describe('User Controller', () => {
  let testUserId;

  //  Setup before tests
  beforeAll(async () => {
    const [result] = await db.query(
      'INSERT INTO users (full_name, email, role) VALUES (?, ?, ?)',
      ['Test User', 'testuser@example.com', 'user']
    );
    testUserId = result.insertId;
  });

  //  Cleanup after tests
  afterAll(async () => {
    await db.query('DELETE FROM users WHERE user_id = ?', [testUserId]);
    await db.end();
  });

  //  GET all users
  test('should fetch all users successfully', async () => {
    const req = {};
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await getAllUsers(req, res);

    expect(res.json).toHaveBeenCalled();
    const users = res.json.mock.calls[0][0];
    expect(Array.isArray(users)).toBe(true);
  });

  //  GET user by ID
  test('should fetch user by ID successfully', async () => {
    const req = { params: { id: testUserId } };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await getUserById(req, res);

    expect(res.json).toHaveBeenCalled();
    const user = res.json.mock.calls[0][0];
    expect(user).toHaveProperty('user_id', testUserId);
  });

  test('should return 404 for non-existent user', async () => {
    const req = { params: { id: 999999 } };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await getUserById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  //  CREATE user
  test('should create a new user successfully', async () => {
    const req = { body: { full_name: 'New User', email: 'new@example.com', role: 'user' } };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await createUser(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'User created' }));

    const newUserId = res.json.mock.calls[0][0].user_id;
    await db.query('DELETE FROM users WHERE user_id = ?', [newUserId]);
  });

  //  UPDATE user
  test('should update an existing user successfully', async () => {
    const req = { params: { id: testUserId }, body: { full_name: 'Updated User' } };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await updateUser(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'User updated' });
  });

  test('should return 404 when updating non-existent user', async () => {
    const req = { params: { id: 999999 }, body: { full_name: 'No One' } };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await updateUser(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  //  DELETE user
  test('should delete user successfully', async () => {
    // first create one dummy user to delete
    const [result] = await db.query(
      'INSERT INTO users (full_name, email, role) VALUES (?, ?, ?)',
      ['Delete User', 'delete@example.com', 'user']
    );

    const req = { params: { id: result.insertId } };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await deleteUser(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'User deleted' });
  });

  test('should return 404 when deleting non-existent user', async () => {
    const req = { params: { id: 999999 } };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await deleteUser(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });
});
