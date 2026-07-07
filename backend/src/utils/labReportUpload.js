const multer = require("multer");
const path = require("path");

// Storage config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(
            null,
            path.join(
                __dirname,
                "../../uploads/lab-reports"
            )
        );
    },

    filename: function (req, file, cb) {
        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9);

        cb(
            null,
            uniqueName +
            path.extname(
                file.originalname
            )
        );
    }
});

// Only PDF allowed
const fileFilter = (
    req,
    file,
    cb
) => {
    if (
        file.mimetype ===
        "application/pdf"
    ) {
        cb(null, true);
    } else {
        cb(
            new Error(
                "Only PDF files allowed"
            ),
            false
        );
    }
};

const upload = multer({
    storage,
    fileFilter
});

module.exports = upload;