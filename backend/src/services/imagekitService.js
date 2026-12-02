const imagekit = require("../config/imagekit");
const crypto = require("crypto");

class ImageKitService {
  /**
   * Generates authentication signature & tokens for frontend direct upload to ImageKit
   */
  getAuthenticationParameters() {
    if (imagekit && typeof imagekit.getAuthenticationParameters === "function") {
      return imagekit.getAuthenticationParameters();
    }

    // Fallback authentication token generation if SDK credentials aren't set
    const token = crypto.randomBytes(16).toString("hex");
    const expire = Math.floor(Date.now() / 1000) + 3600;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY || "dummy_private_key";
    
    const signature = crypto
      .createHmac("sha1", privateKey)
      .update(token + expire)
      .digest("hex");

    return {
      token,
      expire,
      signature,
    };
  }

  /**
   * Upload image or document buffer directly to ImageKit
   */
  async uploadImage(fileBuffer, fileName = "receipt.jpg", folder = "/receipts") {
    if (!imagekit) {
      return {
        success: false,
        message: "ImageKit credentials not configured",
        url: null,
      };
    }

    try {
      const response = await imagekit.upload({
        file: fileBuffer, // buffer, base64 string or file URL
        fileName: `${Date.now()}_${fileName}`,
        folder: folder,
      });

      return {
        success: true,
        fileId: response.fileId,
        url: response.url,
        thumbnailUrl: response.thumbnailUrl,
      };
    } catch (error) {
      console.error("ImageKit upload error:", error);
      throw new Error(`ImageKit Upload Failed: ${error.message}`);
    }
  }

  /**
   * Best-effort delete a stored file from ImageKit by fileId
   */
  async deleteFile(fileId) {
    if (!imagekit || !fileId) return false;
    try {
      await imagekit.deleteFile(fileId);
      return true;
    } catch (error) {
      console.warn("ImageKit delete warning:", error.message);
      return false;
    }
  }
}

module.exports = new ImageKitService();
