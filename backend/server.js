
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");

const {
  initializeApp,
  cert,
} = require("firebase-admin/app");

const {
  getAuth,
} = require("firebase-admin/auth");

const {
  getFirestore,
} = require("firebase-admin/firestore");

dotenv.config();

// =====================================
// FIREBASE ADMIN INITIALIZATION
// =====================================

const serviceAccount = require("./serviceAccountKey.json");

initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth();
const db = getFirestore();

// =====================================
// EXPRESS APP
// =====================================

const app = express();
app.use((req, res, next) => {
  console.log(
    "REQUEST:",
    req.method,
    req.url,
    "| ORIGIN:",
    req.headers.origin
  );
  next();
});

const PORT = process.env.PORT || 5000;

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://10.158.152.222:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // (for example, direct browser health checks).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// =====================================
// CLOUDINARY CONFIGURATION
// =====================================

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// =====================================
// MULTER IMAGE UPLOAD CONFIGURATION
// =====================================

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Only JPG, PNG and WEBP images are allowed")
      );
    }

    cb(null, true);
  },
});

// =====================================
// VERIFY FIREBASE ADMIN
// =====================================

async function verifyAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        error: "Login required",
      });
    }

    const token = authHeader.substring(7);

    const decodedToken = await auth.verifyIdToken(token);

    const adminDoc = await db
      .collection("admins")
      .doc(decodedToken.uid)
      .get();

    if (
      !adminDoc.exists ||
      adminDoc.data().role !== "admin"
    ) {
      return res.status(403).json({
        error: "Admin access required",
      });
    }

    req.user = decodedToken;

    next();

  } catch (error) {
    console.error("Admin verification error:", error.message);

    return res.status(401).json({
      error: "Invalid authentication",
    });
  }
}

// =====================================
// BACKEND HEALTH CHECK
// =====================================

app.get("/", (req, res) => {
  res.status(200).send(
    "ALLORA Backend is running!"
  );
});

// =====================================
// ADMIN CLOUDINARY IMAGE UPLOAD
// =====================================

app.post(
  "/api/upload",
  verifyAdmin,
  upload.single("image"),

  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "Image is required",
        });
      }

      const result = await new Promise(
        (resolve, reject) => {

          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "allora/products",
              resource_type: "image",
            },

            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve(result);
              }
            }
          );

          stream.end(req.file.buffer);
        }
      );

      return res.status(200).json({
        message: "Image uploaded successfully",
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });

} catch (error) {
  console.error("========== UPLOAD ERROR ==========");
  console.error("Message:", error.message);
  console.error("Name:", error.name);
  console.error("HTTP Code:", error.http_code);
  console.error("==================================");

  return res.status(500).json({
    error: error.message || "Image upload failed",
  });
}
  }
);

// =====================================
// ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      error:
        error.code === "LIMIT_FILE_SIZE"
          ? "Image must be smaller than 5 MB"
          : error.message,
    });
  }

  if (error.message === "Not allowed by CORS") {
    return res.status(403).json({
      error: "This website origin is not allowed",
    });
  }

  if (
    error.message.includes("Only JPG, PNG and WEBP")
  ) {
    return res.status(400).json({
      error: error.message,
    });
  }

  return res.status(500).json({
    error: "Something went wrong on the server",
  });
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, "0.0.0.0", () => {
  console.log("-----------------------------------");
  console.log("ALLORA Backend is running!");
  console.log(`Port: ${PORT}`);
  console.log("Local: http://localhost:" + PORT);
  console.log("Network: http://10.158.152.222:" + PORT);
  console.log("-----------------------------------");
});
