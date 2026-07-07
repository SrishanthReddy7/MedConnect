const sendSMS = async (phone, message) => {
    console.log("\n========== SMS ==========");
    console.log("Phone:", phone);
    console.log("Message:", message);
    console.log("=========================\n");
};

module.exports = { sendSMS };