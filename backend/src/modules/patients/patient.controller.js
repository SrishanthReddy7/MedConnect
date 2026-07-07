const service = require("./patient.service");

const getMyProfile = async (req, res) => {
    try {
        const patient =
            await service.getMyProfile(req.user.id);

        return res.status(200).json({
            success: true,
            data: patient
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

const updateMyProfile = async (req, res) => {
    try {
        const patient =
            await service.updateMyProfile(
                req.user.id,
                req.body
            );

        return res.status(200).json({
            success: true,
            data: patient
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile
};