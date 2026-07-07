const express = require("express");
const router = express.Router();

const controller =
    require("./labOrder.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// Doctor creates lab order (books test)
router.post(
    "/",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.createLabOrder
);

// Patient views own lab orders
router.get(
    "/my",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.getMyLabOrders
);

// Doctor or Patient cancels order
router.patch(
    "/:labOrderId/cancel",
    authMiddleware,
    controller.cancelLabOrder
);

// Lab technician views all orders
router.get(
    "/lab",
    authMiddleware,
    roleMiddleware("LAB_TECHNICIAN"),
    controller.getLabOrders
);

module.exports = router;