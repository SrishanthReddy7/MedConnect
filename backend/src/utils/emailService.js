const sendEmail = async (to, subject, body) => {
    console.log("\n========== EMAIL ==========");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log("Body:", body);
    console.log("===========================\n");
};

module.exports = { sendEmail };