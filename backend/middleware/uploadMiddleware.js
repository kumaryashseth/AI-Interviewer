import multer from "multer";
import path from "path";


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); 
  },
  filename: function (req, file, cb) {
    const ext=path.extname(file.originalname);
    const baseName=path.basename(file.originalname,ext);
    const sessionId=req.params.id || "unknown";
    cb(null,`${baseName}-${sessionId}${ext}`); 
  },
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("audio/") || file.mimetype === "application/octet-stream") {
        cb(null, true);
    } else {
        cb(new Error("Not an audio file"), false);
    }
};

const upload = multer({ storage: storage, fileFilter: fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

const uploadSingleAudio = upload.single("audio");

export {uploadSingleAudio};