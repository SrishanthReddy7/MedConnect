const service = require("./labOrder.service");

// Doctor creates lab order
const createLabOrder = async (req, res) => {
    try {
        const order =
            await service.createLabOrder(
                req.user.id,
                req.body
            );

        return res.status(201).json({
            success: true,
            data: order
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Patient views own lab orders
const getMyLabOrders = async (req, res) => {
    try {
        const orders =
            await service.getMyLabOrders(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Doctor or Patient cancels lab order
const cancelLabOrder = async (req, res) => {
    try {
        const { labOrderId } = req.params;

        const order =
            await service.cancelLabOrder(
                labOrderId,
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Lab tech views all orders
const getLabOrders = async (req, res) => {
    try {
        const orders =
            await service.getAllLabOrders();

        return res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createLabOrder,
    getMyLabOrders,
    cancelLabOrder,
    getLabOrders
};