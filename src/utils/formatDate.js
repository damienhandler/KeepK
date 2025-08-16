// Helper function to format date to DD/MM/YYYY
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const parts = dateString.split('-'); // Expects YYYY-MM-DD from Apps Script
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  // Fallback if the format is unexpected (should be rare with Apps Script fix)
  try {
      const dateObj = new Date(dateString + 'T00:00:00'); // Parse as UTC date to avoid timezone shifts
      if (!isNaN(dateObj.getTime())) { // Check if it's a valid date
          const day = String(dateObj.getUTCDate()).padStart(2, '0'); // Use UTC methods
          const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
          const year = dateObj.getUTCFullYear();
          return `${day}/${month}/${year}`;
      }
  } catch (e) {
      console.error("Date formatting error:", e);
  }
  return dateString; // Return original if all parsing/formatting fails
};
