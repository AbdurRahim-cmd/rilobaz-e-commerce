import request from "supertest";

import app from "../../src/app.js";

describe("Health API", () => {
  it("should return API health status", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.body).toEqual({
      success: true,
      message: "E-commerce API is running",
      data: null,
    });
  });
});
