import request from "supertest";

import app from "../../src/app.js";

describe("Authentication API", () => {
  const user = {
    name: "Test User",
    email: "testuser@example.com",
    password: "password123",
  };

  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const response = await request(app).post("/api/auth/register").send(user);

      expect(response.statusCode).toBe(201);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();
    });

    it("should reject duplicate email", async () => {
      await request(app).post("/api/auth/register").send(user);

      const response = await request(app).post("/api/auth/register").send(user);

      expect(response.statusCode).toBe(409);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid email", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Test User",
        email: "invalid-email",
        password: "password123",
      });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject short password", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Test User",
        email: "shortpass@example.com",
        password: "123",
      });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject missing required fields", async () => {
      const response = await request(app).post("/api/auth/register").send({});

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(user);
    });

    it("should login with valid credentials", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: user.password,
      });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });

    it("should reject invalid password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: "wrongpassword",
      });

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject non-existing user", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "doesnotexist@example.com",
        password: "password123",
      });

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/auth/me", () => {
    let token;

    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(user);

      const loginResponse = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: user.password,
      });

      token = loginResponse.body.data.accessToken;
    });

    it("should return authenticated user", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data.userId).toBeDefined();

      expect(response.body.data.role).toBeDefined();
    });

    it("should reject request without token", async () => {
      const response = await request(app).get("/api/auth/me");

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token");

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });
  });
});
