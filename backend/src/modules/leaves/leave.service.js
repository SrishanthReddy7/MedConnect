const repo = require("./leave.repository");
const doctorRepo = require("../doctors/doctor.repository");

const applyLeave = async ({
    userId,
    startDate,
    endDate,
    reason
}) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor profile not found");
    }

    if (new Date(startDate) > new Date(endDate)) {
        throw new Error(
            "Start date cannot be after end date"
        );
    }

    // BUG 6: Leave starts as PENDING — admin must approve
    return repo.createLeave({
        doctorId: doctor.id,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
        status: "PENDING"
    });
};

const getDoctorLeaves = async (doctorId) => {
    return repo.getLeavesByDoctor(doctorId);
};

// Used by bookAppointment — only APPROVED leaves block
const isDoctorOnLeave = async (doctorId, date) => {
    return repo.findLeaveForDoctorOnDate(
        doctorId,
        date
    );
};

/* ── BUG 6: Admin approval workflow ── */

const getPendingLeaves = async (user) => {
    if (!user.hospitalId) {
        throw new Error("Admin has no hospital");
    }
    return repo.getPendingLeaves(user.hospitalId);
};

const approveLeave = async (leaveId, user) => {
    if (!user.hospitalId) {
        throw new Error("Admin has no hospital");
    }

    const leave = await repo.findLeaveById(leaveId);
    if (!leave) throw new Error("Leave not found");

    const leaveHospitalId =
        leave.doctor?.user?.hospitalId;

    if (leaveHospitalId !== user.hospitalId) {
        throw new Error(
            "Unauthorized: leave belongs to a different hospital"
        );
    }

    if (leave.status !== "PENDING") {
        throw new Error(
            `Leave is already ${leave.status}`
        );
    }

    return repo.approveLeave(leaveId, user.id);
};

const rejectLeave = async (leaveId, user) => {
    if (!user.hospitalId) {
        throw new Error("Admin has no hospital");
    }

    const leave = await repo.findLeaveById(leaveId);
    if (!leave) throw new Error("Leave not found");

    const leaveHospitalId =
        leave.doctor?.user?.hospitalId;

    if (leaveHospitalId !== user.hospitalId) {
        throw new Error(
            "Unauthorized: leave belongs to a different hospital"
        );
    }

    if (leave.status !== "PENDING") {
        throw new Error(
            `Leave is already ${leave.status}`
        );
    }

    return repo.rejectLeave(leaveId, user.id);
};

module.exports = {
    applyLeave,
    getDoctorLeaves,
    isDoctorOnLeave,
    getPendingLeaves,
    approveLeave,
    rejectLeave
};