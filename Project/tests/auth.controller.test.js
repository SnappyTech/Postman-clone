const { login, getProfile } = require("../controllers/auth.controller");
const pool = require("../config/db");
const bcrypt = require("bcrypt");



describe("Auth Controller ", () => {
  let testUser = {
    full_name: "Test User",
    email: "jestuser@example.com",
    password: "12345",
    role: "user",
  };

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash(testUser.password, 10); 

    await pool.query(
  "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)",
  [testUser.full_name, testUser.email, hashedPassword, testUser.role]
);
  });

  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE email = ?", [testUser.email]); 
    await pool.end();
  });

  test("should login successfully and return JWT token", async () => {
    const req = {
      body: { email: testUser.email, password: testUser.password },
    };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await login(req, res);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Login successful",
        token: expect.any(String),
      })
    );
  });

  test("should fail for invalid password", async () => {
    const req = {
      body: { email: testUser.email, password: "wrongpass" },
    };
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid email or password",
    });
  });

  test("should return profile data successfully", async () => {
  const req = { user: { id: 1, email: testUser.email, role: testUser.role } };
  const res = { json: jest.fn() };

  await getProfile(req, res);

  expect(res.json).toHaveBeenCalledWith({
    message: "Profile fetched successfully",
    user: req.user,
    });
  });

});
