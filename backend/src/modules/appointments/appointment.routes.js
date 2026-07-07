const express = require("express");
const router = express.Router();

const controller = require("./appointment.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const roleMiddleware = require("../../middleware/role.middleware");

router.get(
    "/slots/:doctorId",
    controller.getAvailableSlots
);

router.post(
    "/book",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.bookAppointment
);

router.get(
    "/my",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.getMyAppointments
);

router.get(
    "/doctor/my",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.getDoctorAppointments
);

router.patch(
    "/cancel/:appointmentId",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.cancelAppointment
);

router.patch(
    "/reschedule/:appointmentId",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.rescheduleAppointment
);

router.patch(
    "/confirm/:appointmentId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.confirmAppointment
);

router.patch(
    "/checkin/:appointmentId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.checkInAppointment
);

router.patch(
    "/complete/:appointmentId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.completeAppointment
);

router.patch(
    "/no-show/:appointmentId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.markNoShow
);

// Doctor slot management
router.get(
    "/slots/my",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.getDoctorAllSlots
);

router.post(
    "/slots",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.createDoctorSlot
);

router.patch(
    "/slots/:slotId/block",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.blockSlot
);

router.delete(
    "/slots/:slotId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.deleteDoctorSlot
);

module.exports = router;