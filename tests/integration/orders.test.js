import request from "supertest";
import argon2 from "argon2";

import app from "../../src/app.js";
import User from "../../src/modules/users/user.model.js";

describe("Orders API", () => {
  let adminToken;
  let customerToken;
  let secondCustomerToken;

  let categoryId;
  let productId;
  let secondCustomerProductId;
  let orderId;

  const adminUser = {
    name: "Order Admin",
    email: "order-admin@example.com",
    password: "password123",
  };

  const customerUser = {
    name: "Order Customer",
    email: "order-customer@example.com",
    password: "password123",
  };

  const secondCustomer = {
    name: "Second Customer",
    email: "second-customer@example.com",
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
     * Create customers through registration API.
     */
    await request(app).post("/api/auth/register").send(customerUser);

    await request(app).post("/api/auth/register").send(secondCustomer);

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
     * Login SECOND CUSTOMER.
     */
    const secondCustomerLogin = await request(app)
      .post("/api/auth/login")
      .send({
        email: secondCustomer.email,
        password: secondCustomer.password,
      });

    expect(secondCustomerLogin.statusCode).toBe(200);

    secondCustomerToken = secondCustomerLogin.body.data.accessToken;

    /*
     * Create category.
     */
    const categoryResponse = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Order Electronics",
        description: "Products for order testing",
      });

    expect(categoryResponse.statusCode).toBe(201);

    categoryId = categoryResponse.body.data._id;

    /*
     * Create product for first customer.
     */
    const productResponse = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Order Laptop",
        description: "Laptop for order testing",
        price: 50000,
        salePrice: 45000,
        stock: 10,
        category: categoryId,
        status: "ACTIVE",
      });

    expect(productResponse.statusCode).toBe(201);

    productId = productResponse.body.data._id;

    /*
     * Create another product for second customer.
     */
    const secondProductResponse = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Second Laptop",
        description: "Second customer product",
        price: 60000,
        salePrice: 55000,
        stock: 10,
        category: categoryId,
        status: "ACTIVE",
      });

    expect(secondProductResponse.statusCode).toBe(201);

    secondCustomerProductId = secondProductResponse.body.data._id;
  });

  describe("POST /api/orders", () => {
    it("should create an order as CUSTOMER", async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: productId,
              quantity: 2,
            },
          ],
        });

      expect(response.statusCode).toBe(201);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data._id).toBeDefined();

      orderId = response.body.data._id;
    });

    it("should reject order creation without authentication", async () => {
      const response = await request(app)
        .post("/api/orders")
        .send({
          items: [
            {
              product: productId,
              quantity: 1,
            },
          ],
        });

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject empty order items", async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [],
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid quantity", async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: productId,
              quantity: 0,
            },
          ],
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid product ID", async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: "invalid-product-id",
              quantity: 1,
            },
          ],
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject unavailable product", async () => {
      const fakeProductId = "507f1f77bcf86cd799439011";

      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: fakeProductId,
              quantity: 1,
            },
          ],
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject order when quantity exceeds stock", async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: productId,
              quantity: 999,
            },
          ],
        });

      expect(response.statusCode).toBe(409);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/orders/my-orders", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: productId,
              quantity: 1,
            },
          ],
        });

      expect(response.statusCode).toBe(201);

      orderId = response.body.data._id;
    });

    it("should get customer's own orders", async () => {
      const response = await request(app)
        .get("/api/orders/my-orders")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(Array.isArray(response.body.data)).toBe(true);

      expect(response.body.data).toHaveLength(1);
    });

    it("should reject without authentication", async () => {
      const response = await request(app).get("/api/orders/my-orders");

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/orders/:id", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: productId,
              quantity: 1,
            },
          ],
        });

      expect(response.statusCode).toBe(201);

      orderId = response.body.data._id;
    });

    it("should get customer's own order", async () => {
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data._id).toBe(orderId);
    });

    it("should reject access without authentication", async () => {
      const response = await request(app).get(`/api/orders/${orderId}`);

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid order ID", async () => {
      const response = await request(app)
        .get("/api/orders/invalid-order-id")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject another customer's order", async () => {
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .set("Authorization", `Bearer ${secondCustomerToken}`);

      expect([403, 404]).toContain(response.statusCode);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/orders/admin/all", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: productId,
              quantity: 1,
            },
          ],
        });

      expect(response.statusCode).toBe(201);

      orderId = response.body.data._id;
    });

    it("should get all orders as ADMIN", async () => {
      const response = await request(app)
        .get("/api/orders/admin/all")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(Array.isArray(response.body.data)).toBe(true);

      expect(response.body.data).toHaveLength(1);
    });

    it("should reject CUSTOMER", async () => {
      const response = await request(app)
        .get("/api/orders/admin/all")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject without authentication", async () => {
      const response = await request(app).get("/api/orders/admin/all");

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("PATCH /api/orders/admin/:id/status", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          items: [
            {
              product: productId,
              quantity: 1,
            },
          ],
        });

      expect(response.statusCode).toBe(201);

      orderId = response.body.data._id;
    });

    it("should update order status as ADMIN", async () => {
      const response = await request(app)
        .patch(`/api/orders/admin/${orderId}/status`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          status: "CONFIRMED",
        });

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      expect(response.body.data.status).toBe("CONFIRMED");
    });

    it("should reject CUSTOMER", async () => {
      const response = await request(app)
        .patch(`/api/orders/admin/${orderId}/status`)
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          status: "CONFIRMED",
        });

      expect(response.statusCode).toBe(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject without authentication", async () => {
      const response = await request(app)
        .patch(`/api/orders/admin/${orderId}/status`)
        .send({
          status: "CONFIRMED",
        });

      expect(response.statusCode).toBe(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid status", async () => {
      const response = await request(app)
        .patch(`/api/orders/admin/${orderId}/status`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          status: "INVALID_STATUS",
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid order ID", async () => {
      const response = await request(app)
        .patch("/api/orders/admin/invalid-id/status")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          status: "CONFIRMED",
        });

      expect(response.statusCode).toBe(400);

      expect(response.body.success).toBe(false);
    });
  });
});
