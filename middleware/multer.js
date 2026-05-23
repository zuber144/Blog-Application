const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.resolve(__dirname, "../public/images");

// Create folder if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("Created uploads folder:", uploadDir);
}

console.log("Multer will save images to:", uploadDir);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const filename = Date.now() + ext;
    console.log("Saving uploaded file as:", filename, "to:", uploadDir);
    cb(null, filename);
  },
});

const multermiddleware = multer({ storage: storage });

module.exports = multermiddleware;
