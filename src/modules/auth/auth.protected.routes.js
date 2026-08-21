import express from "express";

import authenticate from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/me", authenticate, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Authenticated user",
    data: {
      userId: req.user.userId,
      role: req.user.role,
    },
  });
});

export default router;
