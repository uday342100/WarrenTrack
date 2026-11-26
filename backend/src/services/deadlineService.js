const { addDays, addMonths, daysBetween, isValidDate } = require("../utils/dateUtils");
const policyService = require("./policyService");

/**
 * Service for deterministic date calculations (return deadline, warranty expiry, status)
 */
class DeadlineService {
  /**
   * Calculates deadlines and status for a purchase object
   */
  calculateDeadlines(purchaseData) {
    const now = new Date();
    const purchaseDate = isValidDate(purchaseData.purchaseDate)
      ? new Date(purchaseData.purchaseDate)
      : now;
    const baseReturnDate = isValidDate(purchaseData.deliveryDate)
      ? new Date(purchaseData.deliveryDate)
      : purchaseDate;

    // Look up policy if return/warranty parameters aren't fully defined
    const matchedPolicy = policyService.findPolicy(
      purchaseData.platform,
      purchaseData.category
    );

    // 1. Calculate Return Policy
    let returnPolicy = {
      eligible: purchaseData.returnPolicy?.eligible ?? true,
      days: purchaseData.returnPolicy?.days ?? (matchedPolicy.found ? matchedPolicy.returnDays : 7),
      deadline: null,
      source: purchaseData.returnPolicy?.source || (matchedPolicy.found ? matchedPolicy.source : "Default Policy"),
      confidence: purchaseData.returnPolicy?.confidence || (matchedPolicy.found ? matchedPolicy.confidence : 0.7),
    };

    if (returnPolicy.eligible && returnPolicy.days > 0) {
      returnPolicy.deadline = addDays(baseReturnDate, returnPolicy.days);
    }

    // 2. Calculate Warranty Expiry
    let warranty = {
      hasWarranty: purchaseData.warranty?.hasWarranty ?? (matchedPolicy.found ? matchedPolicy.warrantyMonths > 0 : true),
      durationMonths: purchaseData.warranty?.durationMonths ?? (matchedPolicy.found ? matchedPolicy.warrantyMonths : 12),
      expiryDate: null,
      source: purchaseData.warranty?.source || (matchedPolicy.found ? matchedPolicy.source : "Manufacturer Warranty"),
      confidence: purchaseData.warranty?.confidence || (matchedPolicy.found ? matchedPolicy.confidence : 0.7),
    };

    if (warranty.hasWarranty && warranty.durationMonths > 0) {
      warranty.expiryDate = addMonths(purchaseDate, warranty.durationMonths);
    }

    // 3. Determine Urgency Status
    const status = this.determineStatus(returnPolicy.deadline, warranty.expiryDate, now);

    return {
      returnPolicy,
      warranty,
      status,
    };
  }

  determineStatus(returnDeadline, warrantyExpiry, now = new Date()) {
    const daysUntilReturn = returnDeadline ? daysBetween(now, returnDeadline) : -999;
    const daysUntilWarranty = warrantyExpiry ? daysBetween(now, warrantyExpiry) : -999;

    // If return window closes in <= 2 days and hasn't passed yet
    if (returnDeadline && daysUntilReturn >= 0 && daysUntilReturn <= 2) {
      return "closing-soon";
    }

    // If return window is open (> 2 days) or warranty is still valid
    if ((returnDeadline && daysUntilReturn > 2) || (warrantyExpiry && daysUntilWarranty >= 0)) {
      return "under-warranty";
    }

    // If both return deadline and warranty have expired
    return "expired";
  }
}

module.exports = new DeadlineService();
