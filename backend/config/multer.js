import multer from "multer";

// Use in-memory storage: Vercel's filesystem is read-only at runtime,
// so uploaded PDFs are parsed from buffer and stored in MongoDB.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const isPdfMime = file.mimetype === "application/pdf";
  const isPdfExt = file.originalname?.toLowerCase().endsWith(".pdf");

  if (isPdfMime || (isPdfExt && file.mimetype === "application/octet-stream")) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed"), false);
  }
};

// Vercel serverless functions cap request bodies at ~4.5MB at the platform level.
const defaultLimit = process.env.VERCEL ? 4 * 1024 * 1024 : 10 * 1024 * 1024;
const maxFileSize = parseInt(process.env.MAX_FILE_SIZE, 10) || defaultLimit;

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSize,
  },
});

export default upload;
