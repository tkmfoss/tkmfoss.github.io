/**
 * Helper to determine if an event date has passed relative to today.
 */
export const isEventPast = (dateStr?: string, status?: string): boolean => {
  if (dateStr) {
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const todayStr = new Date(Date.now() + istOffsetMs).toISOString().split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
      return dateStr < todayStr;
    }
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      return parsed.getTime() < new Date(todayStr).getTime();
    }
  }
  return status === 'COMPLETED';
};

/**
 * Formats ISO YYYY-MM-DD or raw strings into readable presentation date.
 */
export const formatEventDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    try {
      const [year, month, day] = dateStr.split('-');
      const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
      return dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }
  return dateStr;
};

