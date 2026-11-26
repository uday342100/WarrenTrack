/**
 * Date utilities for WarrenTrack
 * Formats dates cleanly and calculates days remaining deterministically without AI
 */

/**
 * Format a date cleanly, e.g. "09 Oct 2026"
 */
export function formatDate(dateString) {
  if (!dateString) return "Not provided";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "Invalid Date";
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return "Not provided";
  }
}

/**
 * Format a date with time if needed, e.g. "09 Oct 2026, 14:30"
 */
export function formatDateTime(dateString) {
  if (!dateString) return "Not provided";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "Invalid Date";
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "Not provided";
  }
}

/**
 * Deterministically calculate days remaining until target date from today
 * Returns positive number if in the future, 0 if today, negative if expired
 */
export function getDaysRemaining(targetDate) {
  if (!targetDate) return null;
  try {
    const target = new Date(targetDate);
    if (isNaN(target.getTime())) return null;

    // Normalize to midnight UTC/local to avoid timezone shifts
    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const targetMidnight = new Date(target.getFullYear(), target.getMonth(), target.getDate());

    const diffTime = targetMidnight.getTime() - todayMidnight.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  } catch {
    return null;
  }
}

/**
 * Formats days remaining as a friendly badge string
 * e.g. "2 days left", "Today is deadline", "Expired 3 days ago"
 */
export function formatDaysRemaining(days) {
  if (days === null || days === undefined) return null;
  if (days > 1) return `${days} days left`;
  if (days === 1) return `1 day left`;
  if (days === 0) return `Deadline is today`;
  if (days === -1) return `Expired yesterday`;
  return `Expired ${Math.abs(days)} days ago`;
}

/**
 * Convert any date to YYYY-MM-DD string for HTML <input type="date">
 */
export function toInputDateFormat(dateString) {
  if (!dateString) return "";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().split("T")[0];
  } catch {
    return "";
  }
}
