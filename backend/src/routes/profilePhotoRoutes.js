
const express = require("express");

const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const uploadProfilePhoto = require("../middleware/uploadMiddleware");

const profilePhotoController = require(
  "../controllers/profilePhotoController"
);

/**
 * @swagger
 * tags:
 *   name: Profile Photo
 *   description: Authenticated user profile photo operations
 */

/**
 * @swagger
 * /api/users/me/profile-photo:
 *   post:
 *     summary: Upload or replace my profile photo
 *     tags: [Profile Photo]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - profile_photo
 *             properties:
 *               profile_photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile photo uploaded successfully
 *       400:
 *         description: Invalid image or missing photo
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 *       413:
 *         description: Image exceeds the 5 MB limit
 */

/**
 * @swagger
 * /api/users/me/profile-photo:
 *   delete:
 *     summary: Remove my profile photo
 *     tags: [Profile Photo]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile photo removed successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 */

const handleUpload = (req, res, next) => {
  uploadProfilePhoto.single("profile_photo")(
    req,
    res,
    (error) => {
      if (!error) {
        return next();
      }

      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "Image size must not exceed 5 MB.",
        });
      }

      if (error.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          success: false,
          message: "Only one profile photo is allowed.",
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message || "Invalid image upload.",
      });
    }
  );
};

router.post(
  "/me/profile-photo",
  authenticateToken,
  handleUpload,
  profilePhotoController.uploadProfilePhoto
);

router.delete(
  "/me/profile-photo",
  authenticateToken,
  profilePhotoController.deleteProfilePhoto
);

module.exports = router;
