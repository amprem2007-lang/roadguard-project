const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const slaService = require('../services/slaService');

// GET /api/dashboard/stats
exports.getStats = async (req, res) => {
  try {
    const list = await Complaint.find();
    const now = new Date();

    let total = list.length;
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    let highRisk = 0;
    let overdue = 0;
    let escalated = 0;
    let verificationPending = 0;

    const byIssueType = {
      Pothole: 0,
      'Damaged Road': 0,
      Waterlogging: 0,
      'Road Obstruction': 0,
      Other: 0
    };

    const bySeverity = {
      Low: 0,
      Medium: 0,
      High: 0,
      Critical: 0
    };

    const byStatus = {
      Submitted: 0,
      'AI Verified': 0,
      Assigned: 0,
      'In Progress': 0,
      'Repair Submitted': 0,
      'Verification Pending': 0,
      Resolved: 0,
      Escalated: 0,
      'Rework Required': 0
    };

    const byDepartment = {};

    for (const c of list) {
      // Status metrics
      if (c.status === 'Submitted' || c.status === 'AI Verified' || c.status === 'Assigned') {
        pending++;
      } else if (c.status === 'In Progress') {
        inProgress++;
      } else if (c.status === 'Resolved') {
        resolved++;
      } else if (c.status === 'Verification Pending' || c.status === 'Repair Submitted') {
        verificationPending++;
      }

      if (c.status === 'Escalated' || c.escalated) {
        escalated++;
      }

      // Risk
      if (c.riskScore >= 70 || c.severity === 'Critical' || c.severity === 'High') {
        highRisk++;
      }

      // Overdue
      if (c.status !== 'Resolved' && c.deadline && new Date(c.deadline) < now) {
        overdue++;
      }

      // Groupings
      if (byIssueType[c.issueType] !== undefined) {
        byIssueType[c.issueType]++;
      } else {
        byIssueType.Other++;
      }

      if (bySeverity[c.severity] !== undefined) {
        bySeverity[c.severity]++;
      }

      if (byStatus[c.status] !== undefined) {
        byStatus[c.status]++;
      }

      const dept = c.department || 'Unassigned';
      byDepartment[dept] = (byDepartment[dept] || 0) + 1;
    }

    const departments = await Department.find();

    res.json({
      success: true,
      data: {
        summary: {
          total,
          pending,
          inProgress,
          resolved,
          highRisk,
          overdue,
          escalated,
          verificationPending
        },
        charts: {
          byIssueType: Object.entries(byIssueType).map(([name, count]) => ({ name, count })),
          bySeverity: Object.entries(bySeverity).map(([name, count]) => ({ name, count })),
          byStatus: Object.entries(byStatus).filter(([_, count]) => count > 0).map(([name, count]) => ({ name, count })),
          byDepartment: Object.entries(byDepartment).map(([name, count]) => ({ name, count }))
        },
        departments
      }
    });
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
