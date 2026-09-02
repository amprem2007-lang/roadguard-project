/**
 * ROAD GUARD AI - SLA & Escalation Engine
 * 
 * Manages severity-based SLA deadlines, real-time countdown formatting,
 * and automated escalation triggers when municipal response times are breached.
 */

// Configurable SLA thresholds (in hours)
const SLA_CONFIG = {
  Critical: 12, // 12 hours max response
  High: 24,     // 24 hours max response
  Medium: 48,   // 48 hours
  Low: 72       // 72 hours
};

/**
 * Calculates deadline Date based on severity and optional start timestamp
 */
function calculateDeadline(severity = 'Medium', startDate = new Date()) {
  const hours = SLA_CONFIG[severity] || SLA_CONFIG.Medium;
  const deadline = new Date(startDate);
  deadline.setTime(deadline.getTime() + hours * 60 * 60 * 1000);
  return deadline;
}

/**
 * Formats time remaining or overdue duration
 * @param {Date|string} deadline
 * @param {string} status
 * @returns {object} { label, isOverdue, hoursRemaining, minutesRemaining }
 */
function evaluateSlaStatus(deadline, status = 'Submitted') {
  if (status === 'Resolved') {
    return {
      label: 'Resolved',
      isOverdue: false,
      hoursRemaining: 0,
      minutesRemaining: 0,
      badgeColor: 'green'
    };
  }

  if (!deadline) {
    return {
      label: 'No Deadline',
      isOverdue: false,
      badgeColor: 'gray'
    };
  }

  const now = new Date().getTime();
  const target = new Date(deadline).getTime();
  const diff = target - now;

  if (diff <= 0) {
    const overdueMs = Math.abs(diff);
    const overdueHours = Math.floor(overdueMs / (1000 * 60 * 60));
    const overdueMins = Math.floor((overdueMs % (1000 * 60 * 60)) / (1000 * 60));
    return {
      label: `OVERDUE (${overdueHours}h ${overdueMins}m)`,
      rawDiff: diff,
      isOverdue: true,
      overdueHours,
      overdueMins,
      badgeColor: 'red'
    };
  }

  const remainingHours = Math.floor(diff / (1000 * 60 * 60));
  const remainingMins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return {
    label: `${remainingHours}h ${remainingMins}m remaining`,
    rawDiff: diff,
    isOverdue: false,
    hoursRemaining: remainingHours,
    minutesRemaining: remainingMins,
    badgeColor: remainingHours < 6 ? 'orange' : 'yellow'
  };
}

/**
 * Automatically checks an array of complaints and escalates those past their deadline
 */
async function processEscalations(complaints, updateCallback) {
  const now = new Date();
  const escalatedList = [];

  for (const c of complaints) {
    if (c.status !== 'Resolved' && c.deadline && new Date(c.deadline) < now) {
      if (!c.escalated || c.status !== 'Escalated') {
        const update = {
          escalated: true,
          status: 'Escalated',
          escalationReason: 'Complaint escalated due to missed deadline.'
        };
        escalatedList.push(c.id);
        if (updateCallback) {
          await updateCallback(c.id, update);
        }
      }
    }
  }

  return escalatedList;
}

module.exports = {
  SLA_CONFIG,
  calculateDeadline,
  evaluateSlaStatus,
  processEscalations
};
