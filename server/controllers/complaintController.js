const Complaint = require('../models/Complaint');
const RepairVerification = require('../models/RepairVerification');
const aiService = require('../services/aiService');
const slaService = require('../services/slaService');
const { seedDatabase, ROAD_IMAGES } = require('../seed/seedData');

// Generates next formatted ID: RG-2026-XXXX
async function generateNextComplaintId() {
  const all = await Complaint.find({});
  const existingNumbers = all
    .map(c => {
      const match = (c.id || c.complaintId || '').match(/RG-2026-(\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(n => !isNaN(n));

  const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
  const nextNum = String(maxNum + 1).padStart(4, '0');
  return `RG-2026-${nextNum}`;
}

// Attach evaluated SLA status to a complaint
function enrichComplaintWithSla(complaint) {
  const slaInfo = slaService.evaluateSlaStatus(complaint.deadline, complaint.status);
  return {
    ...complaint,
    slaInfo,
    timeRemaining: slaInfo.label,
    isOverdue: slaInfo.isOverdue
  };
}

// GET /api/complaints
exports.getComplaints = async (req, res) => {
  try {
    const { status, severity, department, search, escalated, overdue } = req.query;
    let list = await Complaint.find();

    // Auto-evaluate escalations in background
    await slaService.processEscalations(list, async (id, update) => {
      await Complaint.findByIdAndUpdate(id, {
        ...update,
        $push: {
          timeline: {
            stage: 'SLA Escalation',
            status: 'Escalated',
            timestamp: new Date(),
            note: 'Complaint automatically escalated due to breach of severity-based SLA deadline.'
          }
        }
      });
    });

    // Re-fetch updated items
    list = await Complaint.find();

    let enriched = list.map(enrichComplaintWithSla);

    if (status && status !== 'All') {
      if (status === 'Overdue') {
        enriched = enriched.filter(c => c.isOverdue && c.status !== 'Resolved');
      } else {
        enriched = enriched.filter(c => c.status === status);
      }
    }

    if (severity && severity !== 'All') {
      enriched = enriched.filter(c => c.severity === severity);
    }

    if (department && department !== 'All') {
      enriched = enriched.filter(c => c.department === department);
    }

    if (escalated === 'true') {
      enriched = enriched.filter(c => c.escalated);
    }

    if (overdue === 'true') {
      enriched = enriched.filter(c => c.isOverdue && c.status !== 'Resolved');
    }

    if (search) {
      const q = search.toLowerCase();
      enriched = enriched.filter(c =>
        (c.id && c.id.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q)) ||
        (c.issueType && c.issueType.toLowerCase().includes(q)) ||
        (c.department && c.department.toLowerCase().includes(q))
      );
    }

    res.json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (err) {
    console.error('Error fetching complaints:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/complaints/:id
exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.json({
      success: true,
      data: enrichComplaintWithSla(complaint)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/complaints
exports.createComplaint = async (req, res) => {
  try {
    const {
      description,
      issueType = 'Pothole',
      latitude,
      longitude,
      address,
      videoUrl,
      reportedBy,
      imageUrl: directImageUrl
    } = req.body;

    if (!description) {
      return res.status(400).json({ success: false, message: 'Issue description is required' });
    }
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ success: false, message: 'GPS coordinates (latitude, longitude) are required' });
    }

    // Determine image URL (from file upload or sample direct URL or fallback)
    let finalImageUrl = directImageUrl;
    if (req.file) {
      finalImageUrl = `/uploads/${req.file.filename}`;
    }
    if (!finalImageUrl) {
      // Pick matching sample image
      const typeKey = issueType.toLowerCase();
      if (typeKey.includes('water')) finalImageUrl = ROAD_IMAGES.waterlogging;
      else if (typeKey.includes('obstruction')) finalImageUrl = ROAD_IMAGES.obstructionTree;
      else if (typeKey.includes('damaged')) finalImageUrl = ROAD_IMAGES.damagedRoad;
      else finalImageUrl = ROAD_IMAGES.potholeDeep;
    }

    // 1. Generate formatted Complaint ID
    const complaintId = await generateNextComplaintId();

    // 2. Call AI Service for defect verification, severity, risk score & department recommendation
    const aiResult = await aiService.analyzeRoadImage(finalImageUrl, description, issueType);

    // 3. Check for geospatial duplicate reports (within 50m)
    const existingOpenComplaints = await Complaint.find({ status: { $ne: 'Resolved' } });
    const duplicateCheck = await aiService.checkDuplicateComplaint(
      { latitude: Number(latitude), longitude: Number(longitude), issueType, id: complaintId },
      existingOpenComplaints
    );

    // 4. Calculate SLA deadline based on AI determined severity
    const createdAt = new Date();
    const deadline = slaService.calculateDeadline(aiResult.severity, createdAt);

    // Initial timeline
    const timeline = [
      {
        stage: 'Reported',
        status: 'Submitted',
        timestamp: createdAt,
        note: `Citizen submitted complaint at coordinates (${Number(latitude).toFixed(4)}, ${Number(longitude).toFixed(4)}).`
      },
      {
        stage: 'AI Analysis',
        status: 'AI Verified',
        timestamp: new Date(createdAt.getTime() + 1000),
        note: `AI Vision Engine verified: ${aiResult.detectedIssue} (Confidence: ${aiResult.confidence}%, Risk: ${aiResult.riskScore}/100, Severity: ${aiResult.severity}).`
      },
      {
        stage: 'Auto-Routing',
        status: 'Assigned',
        timestamp: new Date(createdAt.getTime() + 2000),
        note: `Auto-routed to ${aiResult.recommendedDepartment} with priority ${aiResult.priority}. SLA deadline set to ${aiResult.severity === 'Critical' ? '12h' : aiResult.severity === 'High' ? '24h' : '48h'}.`
      }
    ];

    if (duplicateCheck.isDuplicate) {
      timeline.push({
        stage: 'Duplicate Warning',
        status: 'Assigned',
        timestamp: new Date(createdAt.getTime() + 2500),
        note: `AI Proximity Warning: Potential duplicate of ${duplicateCheck.possibleDuplicateId} (${duplicateCheck.distanceMeters}m away).`
      });
    }

    const complaintData = {
      id: complaintId,
      complaintId,
      description,
      issueType,
      imageUrl: finalImageUrl,
      beforeImage: finalImageUrl,
      videoUrl: videoUrl || '',
      latitude: Number(latitude),
      longitude: Number(longitude),
      address: address || 'Civic Roadway, Metro Sector',
      status: 'Assigned',
      severity: aiResult.severity,
      riskScore: aiResult.riskScore,
      aiConfidence: aiResult.confidence,
      aiDetectedIssue: aiResult.detectedIssue,
      aiReasoning: aiResult.reasoning,
      hazardFactors: aiResult.hazardFactors || [],
      possibleDuplicate: duplicateCheck.isDuplicate,
      duplicateOf: duplicateCheck.possibleDuplicateId,
      duplicateDistance: duplicateCheck.distanceMeters,
      department: aiResult.recommendedDepartment,
      priority: aiResult.priority,
      createdAt,
      deadline,
      escalated: false,
      reportedBy: reportedBy || 'Civic User',
      timeline
    };

    const newComplaint = await Complaint.create(complaintData);

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: enrichComplaintWithSla(newComplaint),
      aiAnalysis: aiResult,
      duplicateCheck
    });
  } catch (err) {
    console.error('Error creating complaint:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/complaints/:id
exports.updateComplaint = async (req, res) => {
  try {
    const { status, department, priority, note } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const update = {};
    if (status) update.status = status;
    if (department) update.department = department;
    if (priority) update.priority = priority;

    const timelineEntry = {
      stage: 'Update',
      status: status || complaint.status,
      timestamp: new Date(),
      note: note || `Municipal officer updated record details.`
    };

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        ...update,
        $push: { timeline: timelineEntry }
      },
      { new: true }
    );

    res.json({
      success: true,
      data: enrichComplaintWithSla(updated)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/complaints/:id/start-work
exports.startWork = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        status: 'In Progress',
        $push: {
          timeline: {
            stage: 'Work Started',
            status: 'In Progress',
            timestamp: new Date(),
            note: 'Officer initiated repair work on-site with road maintenance team.'
          }
        }
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Work status set to In Progress',
      data: enrichComplaintWithSla(updated)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/complaints/:id/repair
exports.submitRepair = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    let afterImageUrl = req.body.afterImageUrl;
    if (req.file) {
      afterImageUrl = `/uploads/${req.file.filename}`;
    }
    if (!afterImageUrl) {
      afterImageUrl = ROAD_IMAGES.repairedRoad;
    }

    const repairNotes = req.body.repairNotes || 'Asphalt patch compacted and sealed flush with roadway.';

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        afterImage: afterImageUrl,
        beforeImage: complaint.imageUrl || complaint.beforeImage,
        repairNotes,
        repairSubmittedAt: new Date(),
        status: 'Verification Pending',
        verificationStatus: 'Pending',
        $push: {
          timeline: {
            stage: 'Repair Submitted',
            status: 'Verification Pending',
            timestamp: new Date(),
            note: `Officer uploaded after-repair photo. Sent to AI Verification Engine.`
          }
        }
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Repair submitted successfully. Ready for AI verification.',
      data: enrichComplaintWithSla(updated)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/complaints/:id/verify
exports.verifyRepair = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const beforeImage = complaint.beforeImage || complaint.imageUrl || ROAD_IMAGES.potholeDeep;
    const afterImage = complaint.afterImage || ROAD_IMAGES.repairedRoad;
    const forceFail = req.body.forceFail === true || req.body.forceFail === 'true';

    // Call modular AI verification service
    const verification = await aiService.verifyRepair(beforeImage, afterImage, complaint.issueType, forceFail);

    const isResolved = verification.verified;
    const nextStatus = isResolved ? 'Resolved' : 'Rework Required';

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        status: nextStatus,
        verificationScore: verification.verificationScore,
        verificationStatus: verification.status,
        verificationDetails: verification.details,
        $push: {
          timeline: {
            stage: 'AI Repair Verification',
            status: nextStatus,
            timestamp: new Date(),
            note: `AI Verification Engine: ${verification.status} (${verification.verificationScore}% match). ${verification.reason}`
          }
        }
      },
      { new: true }
    );

    // Record verification document
    await RepairVerification.create({
      id: `VERIFY-${Date.now()}`,
      complaintId: complaint.id,
      beforeImage,
      afterImage,
      verificationScore: verification.verificationScore,
      status: verification.status,
      metrics: {
        surfaceFlatnessScore: verification.details?.surfaceLeveling?.score || 94,
        edgeSealingScore: verification.details?.edgeSealing?.score || 92,
        debrisClearanceScore: verification.details?.debrisClearance?.score || 98,
        structuralIntegrity: verification.details?.structuralCompaction?.score || 95
      },
      notes: verification.reason
    });

    res.json({
      success: true,
      verification,
      data: enrichComplaintWithSla(updated)
    });
  } catch (err) {
    console.error('Error in repair verification:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Standalone AI image analyze endpoint: POST /api/complaints/analyze-image
exports.analyzeImageStandalone = async (req, res) => {
  try {
    let imageUrl = req.body.imageUrl;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }
    const description = req.body.description || '';
    const issueType = req.body.issueType || 'Pothole';

    const result = await aiService.analyzeRoadImage(imageUrl, description, issueType);
    res.json({
      success: true,
      analysis: result
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Demo Simulation: Simulate SLA Expiry / Overdue: POST /api/demo/simulate-overdue/:id
exports.simulateOverdue = async (req, res) => {
  try {
    const id = req.params.id;
    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Rewind deadline to 4 hours in the past
    const pastDeadline = new Date(Date.now() - 4 * 60 * 60 * 1000);

    const updated = await Complaint.findByIdAndUpdate(
      id,
      {
        deadline: pastDeadline,
        status: 'Escalated',
        escalated: true,
        escalationReason: 'Complaint escalated due to missed deadline.',
        $push: {
          timeline: {
            stage: 'SLA Breach Triggered',
            status: 'Escalated',
            timestamp: new Date(),
            note: 'DEMO SIMULATION: SLA expired. Auto-escalated to Municipal Commissioner dashboard.'
          }
        }
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `Complaint ${id} simulated as Overdue & Escalated successfully`,
      data: enrichComplaintWithSla(updated)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Demo Simulation: Simulate Duplicate: POST /api/demo/simulate-duplicate
exports.simulateDuplicate = async (req, res) => {
  try {
    // Pick an existing open complaint to duplicate
    const complaints = await Complaint.find({ status: { $ne: 'Resolved' } });
    const target = complaints[0] || {
      latitude: 12.9716,
      longitude: 77.5946,
      issueType: 'Pothole',
      address: 'Central Corridor'
    };

    // Add tiny offset (~15 meters: ~0.00013 deg)
    const latOffset = (Math.random() - 0.5) * 0.0002;
    const lngOffset = (Math.random() - 0.5) * 0.0002;
    const newLat = target.latitude + latOffset;
    const newLng = target.longitude + lngOffset;

    const reqMock = {
      body: {
        description: `Nearby report: ${target.issueType} observed in same lane.`,
        issueType: target.issueType,
        latitude: newLat,
        longitude: newLng,
        address: `${target.address} (Nearby)`,
        reportedBy: 'Demo Citizen 2',
        imageUrl: target.imageUrl
      }
    };

    // Use createComplaint logic
    return exports.createComplaint(reqMock, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Demo Reset & Seed: POST /api/demo/seed
exports.seedDemoData = async (req, res) => {
  try {
    const result = await seedDatabase();
    res.json({
      success: true,
      message: 'Demo dataset successfully loaded with 15 rich complaints, duplicates, and repairs.',
      result
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
