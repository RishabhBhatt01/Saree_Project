const express = require("express");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");
const {
  sareeController,
  getSarees,
  getOneSaree,
  updateSaree,
  deleteSaree,
} = require("../controller/saree.controller");

const router = express.Router();

// sareeImg = cover (1 file), images = extra photos (up to 5 files)
const sareeUploads = upload.fields([
  { name: "sareeImg", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

router.post(
  "/create-sarees",
  authMiddleware,
  adminMiddleware,
  sareeUploads,
  sareeController
);

router.put(
  "/update-saree/:id",
  authMiddleware,
  adminMiddleware,
  sareeUploads,
  updateSaree
);

router.delete(
  "/delete-saree/:id",
  authMiddleware,
  adminMiddleware,
  deleteSaree
);

router.get("/getsarees", getSarees);
router.get("/getOneSaree/:id", getOneSaree);

module.exports = router;