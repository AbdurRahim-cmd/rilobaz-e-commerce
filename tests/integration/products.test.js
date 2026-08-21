import request from "supertest";
import argon2 from "argon2";

import app from "../../src/app.js";
import User from "../../src/modules/users/user.model.js";

describe("Products API", () => {
  let adminToken;
  let customerToken;
  let categoryId;
  let productId;

  const adminUser = {
    name: "Product Admin",
    email: "product-admin@example.com",
    password: "password123",
  };

  const customerUser = {
    name: "Product Customer",
    email: "product-customer@example.com",
    password: "password123",
  };

  beforeEach(async () => {
    /*
     * Create ADMIN directly in test database.
     */
    const hashedPassword = await argon2.hash(adminUser.password);

    await User.create({
      name: adminUser.name,
      email: adminUser.email,
      password: hashedPassword,
      role: "ADMIN",
    });

    /*
     * Create CUSTOMER through registration API.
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

    /*
     * Create category required for products.
     */
    const categoryResponse = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Electronics",
        description: "Electronic products",
      });

    expect(categoryResponse.statusCode).toBe(201);

    categoryId = categoryResponse.body.data._id;
  });

  const productData = () => ({
    name: "Test Laptop",
    description: "A test laptop",
    price: 50000,
    salePrice: 45000,
    stock: 10,
    category: categoryId,
    status: "ACTIVE",
  });

  describe("POST /api/products", () => {
    it("should create a product as ADMIN", async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(productData());

      expect(response.statusCode).toBe(201);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data.name).toBe("Test Laptop");

      expect(response.body.data.price).toBe(50000);

      expect(response.body.data.stock).toBe(10);

      expect(response.body.data._id).toBeDefined();

      productId = response.body.data._id;
    });

    it("should reject product creation without authentication", async () => {
      const response = await request(app)
        .post("/api/products")
        .send(productData());

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject product creation by CUSTOMER", async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${customerToken}`)
        .send(productData());

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid product data", async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "A",
          price: -100,
          stock: -1,
          category: categoryId,
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject sale price greater than product price", async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Invalid Sale Product",
          price: 1000,
          salePrice: 1500,
          stock: 10,
          category: categoryId,
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/products", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(productData());

      expect(response.statusCode).toBe(201);

      productId = response.body.data._id;
    });

    it("should get products", async () => {
      const response = await request(app).get("/api/products");

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();
    });

    it("should search products", async () => {
      const response = await request(app).get("/api/products").query({
        search: "Laptop",
      });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);
    });

    it("should filter products by category", async () => {
      const response = await request(app).get("/api/products").query({
        category: categoryId,
      });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);
    });

    it("should filter products by price range", async () => {
      const response = await request(app).get("/api/products").query({
        minPrice: 40000,
        maxPrice: 60000,
      });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);
    });

    it("should support pagination", async () => {
      const response = await request(app).get("/api/products").query({
        page: 1,
        limit: 10,
      });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe("GET /api/products/:id", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(productData());

      expect(response.statusCode).toBe(201);

      productId = response.body.data._id;
    });

    it("should get product by ID", async () => {
      const response = await request(app).get(`/api/products/${productId}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data._id).toBe(productId);

      expect(response.body.data.name).toBe("Test Laptop");
    });

    it("should reject invalid product ID", async () => {
      const response = await request(app).get("/api/products/invalid-id");

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should return 404 for non-existing product", async () => {
      const fakeId = "507f1f77bcf86cd799439011";

      const response = await request(app).get(`/api/products/${fakeId}`);

      expect(response.statusCode).toBe(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/products/admin/list", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(productData());

      expect(response.statusCode).toBe(201);

      productId = response.body.data._id;
    });

    it("should get admin product list as ADMIN", async () => {
      const response = await request(app)
        .get("/api/products/admin/list")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();
    });

    it("should reject admin product list without authentication", async () => {
      const response = await request(app).get("/api/products/admin/list");

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject admin product list for CUSTOMER", async () => {
      const response = await request(app)
        .get("/api/products/admin/list")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe("PUT /api/products/:id", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(productData());

      expect(response.statusCode).toBe(201);

      productId = response.body.data._id;
    });

    it("should update product as ADMIN", async () => {
      const response = await request(app)
        .put(`/api/products/${productId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Laptop",
          price: 55000,
        });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data.name).toBe("Updated Laptop");

      expect(response.body.data.price).toBe(55000);
    });

    it("should reject update by CUSTOMER", async () => {
      const response = await request(app)
        .put(`/api/products/${productId}`)
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          name: "Customer Updated Laptop",
        });

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject update without authentication", async () => {
      const response = await request(app)
        .put(`/api/products/${productId}`)
        .send({
          name: "Updated Laptop",
        });

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid product ID", async () => {
      const response = await request(app)
        .put("/api/products/invalid-id")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Laptop",
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/products/:id", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(productData());

      expect(response.statusCode).toBe(201);

      productId = response.body.data._id;
    });

    it("should delete product as ADMIN", async () => {
      const response = await request(app)
        .delete(`/api/products/${productId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);
    });

    it("should reject deletion by CUSTOMER", async () => {
      const response = await request(app)
        .delete(`/api/products/${productId}`)
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject deletion without authentication", async () => {
      const response = await request(app).delete(`/api/products/${productId}`);

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid product ID", async () => {
      const response = await request(app)
        .delete("/api/products/invalid-id")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });
  });
});
