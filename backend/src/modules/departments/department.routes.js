const express = require("express");
const router = express.Router();

const controller = require("./department.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// ---------------- PUBLIC ----------------

// Public route (patients can search all departments)
router.get("/", controller.getDepartments);

// Admin route (only own hospital departments)
router.get(
    "/admin/my",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.getMyDepartments
);

// IMPORTANT: keep before /:departmentId
router.get(
    "/hospital/:hospitalId",
    controller.getDepartmentsByHospital
);

router.get(
    "/:departmentId",
    controller.getDepartment
);

// ---------------- ADMIN ----------------

router.post(
    "/",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.createDepartment
);

router.patch(
    "/:departmentId",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.updateDepartment
);

router.delete(
    "/:departmentId",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.deleteDepartment
);

module.exports = router;