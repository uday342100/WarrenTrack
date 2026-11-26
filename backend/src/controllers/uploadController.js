const imagekitService = require("../services/imagekitService");
const { sendSuccess } = require("../utils/responseUtils");

class UploadController {
  /**
   * GET /api/upload/auth
   * Get direct upload authentication credentials for ImageKit frontend uploads
   */
  getAuth(req, res, next) {
    try {
      const authParams = imagekitService.getAuthenticationParameters();
      return sendSuccess(res, authParams, 200, "ImageKit auth parameters generated");
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UploadController();
