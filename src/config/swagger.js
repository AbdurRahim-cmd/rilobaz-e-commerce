import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.3",

    info: {
      title: "E-commerce REST API",
      version: "1.0.0",
      description: "REST API for an Riolabz E-commerce application ",
    },

    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT token",
        },
      },

      schemas: {
        RegisterRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: {
              type: "string",
              minLength: 2,
              example: "John Doe",
            },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            password: {
              type: "string",
              minLength: 8,
              example: "password123",
            },
          },
        },

        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "ar878822@gmail.com",
            },
            password: {
              type: "string",
              example: "12345678",
            },
          },
        },

        CategoryCreateRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: {
              type: "string",
              minLength: 2,
              example: "Electronics",
            },
            description: {
              type: "string",
              example: "Electronic products",
            },
            parent: {
              type: "string",
              nullable: true,
              example: null,
            },
            isActive: {
              type: "boolean",
              example: true,
            },
          },
        },

        CategoryUpdateRequest: {
          type: "object",
          properties: {
            name: {
              type: "string",
              minLength: 2,
              example: "Updated Electronics",
            },
            description: {
              type: "string",
              example: "Updated description",
            },
            parent: {
              type: "string",
              nullable: true,
              example: null,
            },
            isActive: {
              type: "boolean",
              example: true,
            },
          },
        },

        ProductCreateRequest: {
          type: "object",
          required: ["name", "price", "stock", "category"],
          properties: {
            name: {
              type: "string",
              minLength: 2,
              example: "Wireless Headphones",
            },
            description: {
              type: "string",
              example: "Bluetooth wireless headphones",
            },
            price: {
              type: "number",
              minimum: 0,
              example: 2999,
            },
            salePrice: {
              type: "number",
              minimum: 0,
              nullable: true,
              example: 2499,
            },
            stock: {
              type: "integer",
              minimum: 0,
              example: 50,
            },
            category: {
              type: "string",
              example: "665abc123456789012345678",
            },
            status: {
              type: "string",
              enum: ["ACTIVE", "INACTIVE"],
              example: "ACTIVE",
            },
          },
        },

        ProductUpdateRequest: {
          type: "object",
          properties: {
            name: {
              type: "string",
              minLength: 2,
              example: "Updated Headphones",
            },
            sku: {
              type: "string",
              minLength: 2,
              example: "WH-1000",
            },
            description: {
              type: "string",
              example: "Updated product description",
            },
            price: {
              type: "number",
              minimum: 0,
              example: 2999,
            },
            salePrice: {
              type: "number",
              minimum: 0,
              nullable: true,
              example: 2499,
            },
            stock: {
              type: "integer",
              minimum: 0,
              example: 40,
            },
            category: {
              type: "string",
              example: "665abc123456789012345678",
            },
            status: {
              type: "string",
              enum: ["ACTIVE", "INACTIVE"],
              example: "ACTIVE",
            },
          },
        },

        OrderItem: {
          type: "object",
          required: ["product", "quantity"],
          properties: {
            product: {
              type: "string",
              example: "665abc123456789012345678",
            },
            quantity: {
              type: "integer",
              minimum: 1,
              example: 2,
            },
          },
        },

        CreateOrderRequest: {
          type: "object",
          required: ["items"],
          properties: {
            items: {
              type: "array",
              minItems: 1,
              items: {
                $ref: "#/components/schemas/OrderItem",
              },
            },
          },
        },

        UpdateOrderStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: [
                "PENDING",
                "CONFIRMED",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED",
              ],
              example: "CONFIRMED",
            },
          },
        },
      },
    },

    tags: [
      {
        name: "Health",
        description: "API health check",
      },
      {
        name: "Authentication",
        description: "User registration and login",
      },
      {
        name: "Categories",
        description: "Category management",
      },
      {
        name: "Products",
        description: "Product management",
      },
      {
        name: "Orders",
        description: "Order management",
      },
    ],
  },

  apis: ["./src/docs/**/*.swagger.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
