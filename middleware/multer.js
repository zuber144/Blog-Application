const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "blog-application",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1600, height: 1600, crop: "limit" }],
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const error = new Error("Only JPG, JPEG, PNG, and WebP images are allowed");
      error.code = "INVALID_IMAGE_TYPE";
      cb(error);
    }
  },
});

function uploadImage(req, res, next) {
  upload.single("myFile")(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).send("Image is too large. Maximum size is 5 MB.");
      }
      return res.status(400).send("Invalid image upload.");
    }

    if (error.code === "INVALID_IMAGE_TYPE") {
      return res.status(400).send(error.message);
    }

    console.error(
      "Cloudinary image upload failed",
      error.name || "Error",
      error.http_code || "unknown status"
    );
    return res
      .status(502)
      .send("Image upload service failed. Check the Cloudinary configuration and try again.");
  });
}

module.exports = { cloudinary, uploadImage };
