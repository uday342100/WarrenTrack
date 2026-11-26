/**
 * Utility functions for date calculations
 */

// Add days to a Date object
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + Number(days));
  return result;
}

// Add months to a Date object
function addMonths(date, months) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + Number(months));
  return result;
}

// Difference in calendar days between two dates (date2 - date1)
function daysBetween(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = d2.getTime() - d1.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Check if a date string/instance is valid
function isValidDate(d) {
  if (d === null || d === undefined || d === "") return false;
  const dateObj = new Date(d);
  return dateObj instanceof Date && !isNaN(dateObj.getTime());
}

module.exports = {
  addDays,
  addMonths,
  daysBetween,
  isValidDate,
};
