const multer = require("multer");
const path = require("path");
const apiError = require("../utils/apiError");
const config = require("../utils/config");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() +
        "_" +
        Math.round(Math.random() * 100000) +
        path.extname(file.originalname),
    );
  },
});

const MAX_SIZE = 5 * 1024 * 1024;

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (config.app.sopported_image_formats.includes(file.mimetype)) {
      cb(null, true); // Accept
    } else {
      cb(apiError(400, "Invalid file type"), false);
    }
  },
});

const imageUploadMiddleware = (req, res, next) => {
  const middleware = upload.single("image"); // (req, res, next) => { ... }
  middleware(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(apiError(400, "File too large"));
      }
      return next(err);
    }
    next();
  });
};

module.exports = imageUploadMiddleware;
