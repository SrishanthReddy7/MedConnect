const service = require("./labReport.service");

// LAB_TECHNICIAN uploads PDF report
const uploadLabReport = async (req, res) => {
    try {
        const report =
            await service.uploadLabReport(
                req.user.id,
                req.file,
                req.body
            );

        return res.status(201).json({
            success: true,
            data: report
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// PATIENT views own reports
const getMyReports = async (req, res) => {
    try {
        const reports =
            await service.getMyReports(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: reports
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get single report — BUG 5: pass full user for RBAC
const getLabReport = async (req, res) => {
    try {
        const { reportId } = req.params;

        const report =
            await service.getLabReport(
                reportId,
                req.user  // full user for role check
            );

        return res.status(200).json({
            success: true,
            data: report
        });

    } catch (error) {
        return res.status(403).json({
            success: false,
            message: error.message
        });
    }
};

// Get patient reports (Doctor context)
const getPatientReports = async (req, res) => {
    try {
        const { patientId } = req.params;
        const reports =
            await service.getPatientReports(
                patientId,
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: reports
        });

    } catch (error) {
        return res.status(403).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    uploadLabReport,
    getMyReports,
    getLabReport,
    getPatientReports
};
