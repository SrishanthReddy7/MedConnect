const service = require("./department.service");

const createDepartment = async (req, res) => {
    try {
        const department =
            await service.createDepartment(
                req.user,
                req.body
            );

        return res.status(201).json({
            success: true,
            data: department
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getDepartments = async (req, res) => {
    try {
        const { hospitalId } = req.query;

        const departments =
            await service.getDepartments(
                hospitalId
            );

        return res.status(200).json({
            success: true,
            data: departments
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getDepartmentsByHospital = async (req, res) => {
    try {
        const { hospitalId } = req.params;

        const departments =
            await service.getDepartmentsByHospital(
                hospitalId
            );

        return res.status(200).json({
            success: true,
            data: departments
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getDepartment = async (req, res) => {
    try {
        const { departmentId } = req.params;

        const department =
            await service.getDepartment(
                departmentId
            );

        return res.status(200).json({
            success: true,
            data: department
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

const updateDepartment = async (req, res) => {
    try {
        const { departmentId } = req.params;

        const updatedDepartment =
            await service.updateDepartment(
                req.user,
                departmentId,
                req.body
            );

        return res.status(200).json({
            success: true,
            data: updatedDepartment
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const deleteDepartment = async (req, res) => {
    try {
        const { departmentId } = req.params;

        await service.deleteDepartment(
            req.user,
            departmentId
        );

        return res.status(200).json({
            success: true,
            message: "Department deleted successfully"
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMyDepartments = async (req, res) => {
    try {
        const departments =
            await service.getDepartments(
                req.user.hospitalId
            );

        return res.status(200).json({
            success: true,
            data: departments
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createDepartment,
    getDepartments,
    getMyDepartments,
    getDepartmentsByHospital,
    getDepartment,
    updateDepartment,
    deleteDepartment,
};