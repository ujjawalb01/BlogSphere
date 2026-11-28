import multer from "multer";

// Keep files in memory so the upload controller can send their buffers to Appwrite.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (/image|video/.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error("Only image and video files are allowed"),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

export default upload;
