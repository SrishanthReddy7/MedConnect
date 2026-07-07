const express = require("express");
const router = express.Router();

const controller = require("./patient.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

router.get(
    "/me",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.getMyProfile
);

router.patch(
    "/profile",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.updateMyProfile
);

module.exports = router;