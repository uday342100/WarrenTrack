const policies = require("../data/policies.json");

/**
 * Service to match platform/category with pre-configured policy rules
 */
class PolicyService {
  findPolicy(platform, category) {
    if (!platform) {
      return { found: false, reason: "No platform provided" };
    }

    const normalizedPlatform = platform.trim().toLowerCase();
    const normalizedCategory = (category || "").trim().toLowerCase();

    // 1. Direct match on platform and category
    let match = policies.find(
      (p) =>
        p.platform.toLowerCase() === normalizedPlatform &&
        p.category.toLowerCase() === normalizedCategory
    );

    // 2. Fallback to platform default category match
    if (!match) {
      match = policies.find(
        (p) =>
          p.platform.toLowerCase() === normalizedPlatform &&
          p.category.toLowerCase() === "default"
      );
    }

    // 3. Fallback to platform-level match on any category
    if (!match) {
      match = policies.find(
        (p) => p.platform.toLowerCase() === normalizedPlatform
      );
    }

    if (match) {
      return {
        found: true,
        platform: match.platform,
        category: match.category,
        returnDays: match.returnDays,
        warrantyMonths: match.warrantyMonths,
        source: match.source || "Policy Dataset",
        confidence: 0.9,
      };
    }

    return {
      found: false,
      reason: `No matching policy found for platform '${platform}' and category '${category}'`,
    };
  }
}

module.exports = new PolicyService();

