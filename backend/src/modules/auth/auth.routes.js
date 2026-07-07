const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const { register, login, getMe, updateMe } = require("./auth.controller");
const authorizeRoles = require("../../middleware/role.middleware");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/me", authMiddleware, getMe);
router.patch("/me", authMiddleware, updateMe);
router.get(
    "/doctor-only",
    authMiddleware,
    authorizeRoles("DOCTOR"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Doctor"
        });
    }
);

module.exports = router;