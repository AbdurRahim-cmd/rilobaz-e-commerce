import request from "supertest";
import argon2 from "argon2";

import app from "../../src/app.js";
import User from "../../src/modules/users/user.model.js";

describe("Categories API", () => {
  let adminToken;
  let customerToken;
  let categoryId;

  const adminUser = {
    name: "Category Admin",
    email: "category-admin@example.com",
    password: "password123",
  };

  const customerUser = {
    name: "Category Customer",
    email: "category-customer@example.com",
    password: "password123",
  };

  beforeEach(async () => {
    /*
     * Create ADMIN directly in the test database.
     *
     * We don't use /register because normal registration
     * should create a CUSTOMER, not an ADMIN.
     */
    const hashedPassword = await argon2.hash(adminUser.password);

    await User.create({
      name: adminUser.name,
      email: adminUser.email,
      password: hashedPassword,
      role: "ADMIN",
    });

    /*
     * Create CUSTOMER through the actual registration API.
     */
    await request(app).post("/api/auth/register").send(customerUser);

    /*
     * Login ADMIN.
     */
    const adminLogin = await request(app).post("/api/auth/login").send({
      email: adminUser.email,
      password: adminUser.password,
    });

    expect(adminLogin.statusCode).toBe(200);

    adminToken = adminLogin.body.data.accessToken;

    /*
     * Login CUSTOMER.
     */
    const customerLogin = await request(app).post("/api/auth/login").send({
      email: customerUser.email,
      password: customerUser.password,
    });

    expect(customerLogin.statusCode).toBe(200);

    customerToken = customerLogin.body.data.accessToken;
  });

  describe("POST /api/categories", () => {
    it("should create a category as ADMIN", async () => {
      const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Electronics",
          description: "Electronic products",
        });

      expect(response.statusCode).toBe(201);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data.name).toBe("Electronics");

      expect(response.body.data._id).toBeDefined();

      categoryId = response.body.data._id;
    });

    it("should reject category creation without authentication", async () => {
      const response = await request(app).post("/api/categories").send({
        name: "Electronics",
      });

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject category creation by CUSTOMER", async () => {
      const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          name: "Electronics",
        });

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid category data", async () => {
      const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "A",
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/categories", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Electronics",
          description: "Electronic products",
        });

      expect(response.statusCode).toBe(201);

      categoryId = response.body.data._id;
    });

    it("should get all categories", async () => {
      const response = await request(app).get("/api/categories");

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(Array.isArray(response.body.data)).toBe(true);

      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0]._id).toBe(categoryId);
    });
  });

  describe("GET /api/categories/:id", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Electronics",
        });

      expect(response.statusCode).toBe(201);

      categoryId = response.body.data._id;
    });

    it("should get category by ID", async () => {
      const response = await request(app).get(`/api/categories/${categoryId}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data._id).toBe(categoryId);

      expect(response.body.data.name).toBe("Electronics");
    });

    it("should reject invalid category ID", async () => {
      const response = await request(app).get("/api/categories/invalid-id");

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should return 404 for non-existing category", async () => {
      const fakeId = "507f1f77bcf86cd799439011";

      const response = await request(app).get(`/api/categories/${fakeId}`);

      expect(response.statusCode).toBe(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("PUT /api/categories/:id", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Electronics",
        });

      expect(response.statusCode).toBe(201);

      categoryId = response.body.data._id;
    });

    it("should update category as ADMIN", async () => {
      const response = await request(app)
        .put(`/api/categories/${categoryId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Electronics",
        });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data.name).toBe("Updated Electronics");
    });

    it("should reject update by CUSTOMER", async () => {
      const response = await request(app)
        .put(`/api/categories/${categoryId}`)
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          name: "Updated Electronics",
        });

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid category ID", async () => {
      const response = await request(app)
        .put("/api/categories/invalid-id")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Electronics",
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/categories/:id", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Electronics",
        });

      expect(response.statusCode).toBe(201);

      categoryId = response.body.data._id;
    });

    it("should delete category as ADMIN", async () => {
      const response = await request(app)
        .delete(`/api/categories/${categoryId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);
    });

    it("should reject deletion by CUSTOMER", async () => {
      const response = await request(app)
        .delete(`/api/categories/${categoryId}`)
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/categories/tree", () => {
    it("should return category tree", async () => {
      const response = await request(app).get("/api/categories/tree");

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });
});
