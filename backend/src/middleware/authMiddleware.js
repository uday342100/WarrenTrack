const { verifyToken } = require("@clerk/backend");
const { sendError } = require("../utils/responseUtils");

/**
 * Middleware to verify Clerk session JWT from the Authorization Bearer header.
 * Attaches `req.userId` and `req.auth` on success; fails closed on missing/invalid tokens.
 */
async function requireClerkAuth(req, res, next) {
  const secretKey = process.env.CLERK_SECRET_KEY;
  const jwtKey = process.env.CLERK_JWT_KEY;

  if (!secretKey && !jwtKey) {
    return sendError(
      res,
      "Backend authentication is not configured. Please set CLERK_SECRET_KEY in backend environment variables.",
      503
    );
  }

  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return sendError(res, "Authentication required. Missing Bearer token.", 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return sendError(res, "Authentication required. Empty Bearer token.", 401);
  }

  try {
    const verifyOptions = {};
    if (secretKey) verifyOptions.secretKey = secretKey;
    if (jwtKey) verifyOptions.jwtKey = jwtKey;

    const result = await verifyToken(token, verifyOptions);

    if (result?.errors && result.errors.length > 0) {
      return sendError(res, "Invalid or expired session token. Please sign in again.", 401);
    }

    const payload = result?.data || result;
    if (!payload || !payload.sub) {
      return sendError(res, "Invalid session token payload.", 401);
    }

    req.auth = payload;
    req.userId = payload.sub;
    return next();
  } catch (error) {
    console.error("Clerk token verification failed:", error.message);
    return sendError(res, "Authentication failed. Please sign in again.", 401);
  }
}

module.exports = {
  requireClerkAuth,
};
