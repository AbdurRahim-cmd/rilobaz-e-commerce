import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

import authRoutes from "./modules/auth/auth.routes.js";
import HTTP_STATUS from "./constants/httpStatus.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import authProtectedRoutes from "./modules/auth/auth.protected.routes.js";
import categoryRoutes from "./modules/categories/category.routes.js";
import productRoutes from "./modules/products/product.routes.js";
import orderRoutes from "./modules/orders/order.routes.js";
import apiRateLimiter from "./middlewares/rateLimit.middleware.js";

const app = express();

// Global Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(apiRateLimiter);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health Check
app.get("/health", (req, res) => {
  return res.status(HTTP_STATUS.OK).json({
    success: true,
    message: "E-commerce API is running",
    data: null,
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/auth", authProtectedRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.use(notFoundMiddleware);

// Global Error Middleware
app.use(errorMiddleware);

export default app;
