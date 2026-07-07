const service = require("./doctor.service");

const getDoctors = async (req, res) => {
    try {
        const {
            hospitalId,
            specialization,
            departmentId
        } = req.query;

        const doctors =
            await service.getDoctors({
                hospitalId,
                specialization,
                departmentId
            });

        return res.status(200).json({
            success: true,
            data: doctors
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctorsByHospital = async (req, res) => {
    try {
        const { hospitalId } = req.params;

        const doctors =
            await service.getDoctorsByHospital(hospitalId);

        return res.status(200).json({
            success: true,
            data: doctors
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params;

        const doctor =
            await service.getDoctor(doctorId);

        return res.status(200).json({
            success: true,
            data: doctor
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

const updateDoctorProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const updatedDoctor =
            await service.updateDoctorProfile(
                userId,
                req.body
            );

        return res.status(200).json({
            success: true,
            data: updatedDoctor
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const updateDoctorByAdmin = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const hospitalId = req.user.hospitalId;

        const doctor =
            await service.updateDoctorByAdmin(
                doctorId,
                hospitalId,
                req.body
            );

        return res.status(200).json({
            success: true,
            data: doctor
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const deactivateDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const hospitalId = req.user.hospitalId;

        const result =
            await service.deactivateDoctor(
                doctorId,
                hospitalId
            );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMyDoctors = async (req, res) => {
    try {
        const doctors =
            await service.getMyDoctors(req.user);

        return res.status(200).json({
            success: true,
            data: doctors
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const createDoctor = async (req, res) => {
    try {
        const hospitalId = req.user.hospitalId;

        const createdDoctor = await service.createDoctor(
            hospitalId,
            req.body
        );

        return res.status(201).json({
            success: true,
            data: createdDoctor
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMyDoctorProfile = async (req, res) => {
    try {
        const doctor =
            await service.getMyDoctorProfile(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: doctor
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getDoctors,
    getMyDoctors,
    getDoctorsByHospital,
    getDoctor,
    getMyDoctorProfile,
    updateDoctorProfile,
    updateDoctorByAdmin,
    deactivateDoctor,
    createDoctor
};