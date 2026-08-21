import express from "express";

import { register, login, refreshToken } from "./auth.controller.js";

import { registerSchema, loginSchema } from "./auth.validation.js";

import validate from "../../middlewares/validate.middleware.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

router.post("/refresh", refreshToken);

export default router;
