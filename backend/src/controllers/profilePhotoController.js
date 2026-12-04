
const fs = require("fs");
const path = require("path");
const pool = require("../config/database");

const getAuthenticatedUserId = (req) =>
  req.user?.user_id ??
  req.user?.userId ??
  req.user?.id;

const getProfilePhotoPath = (photoUrl) => {
  if (!photoUrl) return null;

  try {
    const pathname = new URL(
      photoUrl,
      "http://localhost"
    ).pathname;

    if (!pathname.startsWith("/uploads/profiles/")) {
      return null;
    }

    const filename = path.basename(pathname);

    if (!filename || filename === "." || filename === "..") {
      return null;
    }

    return path.join(
      __dirname,
      "../../uploads/profiles",
      filename
    );
  } catch {
    return null;
  }
};

const deletePhotoFile = async (photoUrl) => {
  const filePath = getProfilePhotoPath(photoUrl);

  if (!filePath) return;

  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Photo deletion error:", error.message);
    }
  }
};

// Upload or replace profile photo
const uploadProfilePhoto = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      if (req.file) {
        await fs.promises.unlink(req.file.path).catch(() => {});
      }

      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile photo.",
      });
    }

    const existingUser = await pool.query(
      `SELECT profile_image_url
       FROM users
       WHERE user_id = $1
         AND deleted_at IS NULL`,
      [userId]
    );

    if (existingUser.rows.length === 0) {
      await fs.promises.unlink(req.file.path).catch(() => {});

      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const oldPhotoUrl = existingUser.rows[0].profile_image_url;

    const newPhotoUrl =
      `${req.protocol}://${req.get("host")}` +
      `/uploads/profiles/${req.file.filename}`;

    const result = await pool.query(
      `UPDATE users
       SET profile_image_url = $1,
           updated_at = NOW()
       WHERE user_id = $2
         AND deleted_at IS NULL
       RETURNING
         user_id,
         full_name,
         profile_image_url,
         updated_at`,
      [newPhotoUrl, userId]
    );

    if (result.rows.length === 0) {
      await fs.promises.unlink(req.file.path).catch(() => {});

      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Remove the old file after successfully saving the new URL.
    if (oldPhotoUrl && oldPhotoUrl !== newPhotoUrl) {
      await deletePhotoFile(oldPhotoUrl);
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo uploaded successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Profile photo upload error:", error.message);

    if (req.file) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: "Unable to upload profile photo.",
    });
  }
};

// Remove profile photo
const deleteProfilePhoto = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const existingUser = await pool.query(
      `SELECT profile_image_url
       FROM users
       WHERE user_id = $1
         AND deleted_at IS NULL`,
      [userId]
    );

    if (existingUser.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const oldPhotoUrl = existingUser.rows[0].profile_image_url;

    const result = await pool.query(
      `UPDATE users
       SET profile_image_url = NULL,
           updated_at = NOW()
       WHERE user_id = $1
         AND deleted_at IS NULL
       RETURNING
         user_id,
         full_name,
         profile_image_url,
         updated_at`,
      [userId]
    );

    if (oldPhotoUrl) {
      await deletePhotoFile(oldPhotoUrl);
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo removed successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Profile photo removal error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to remove profile photo.",
    });
  }
};

module.exports = {
  uploadProfilePhoto,
  deleteProfilePhoto,
};
