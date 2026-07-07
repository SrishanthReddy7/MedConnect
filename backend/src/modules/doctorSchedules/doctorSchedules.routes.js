const express = require("express");
const router = express.Router();

const controller =
    require("./doctorSchedules.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

router.post(
    "/",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.createSchedule
);

router.get(
    "/my",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.getMySchedules
);

router.patch(
    "/:scheduleId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.updateSchedule
);

router.delete(
    "/:scheduleId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.deleteSchedule
);

module.exports = router;