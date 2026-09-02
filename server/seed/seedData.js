const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Department = require('../models/Department');
const RepairVerification = require('../models/RepairVerification');
const store = require('../models/store');
const { calculateDeadline } = require('../services/slaService');

// High-quality, reliable civic road defect imagery
const ROAD_IMAGES = {
  potholeDeep: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
  potholeMedium: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80',
  damagedRoad: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80',
  waterlogging: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80',
  waterloggingSevere: 'https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=800&q=80',
  obstructionTree: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
  obstructionDebris: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
  repairedRoad: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
  minorCrack: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80'
};

const bcrypt = require('bcryptjs');

const INITIAL_DEPARTMENTS = [
  { id: 'dept-1', name: 'PWD / Roads Department', code: 'PWD-ROADS', description: 'Primary roadway maintenance and structural repairs', activeOfficers: 18, defaultSlaHours: 24 },
  { id: 'dept-2', name: 'Roads Department', code: 'CITY-ROADS', description: 'Municipal arterial streets and surface repaving', activeOfficers: 14, defaultSlaHours: 48 },
  { id: 'dept-3', name: 'Stormwater / Drainage Department', code: 'DRAINAGE', description: 'Catch basins, culverts, and flood waterlogging control', activeOfficers: 10, defaultSlaHours: 12 },
  { id: 'dept-4', name: 'Municipal Enforcement', code: 'ENFORCE', description: 'Emergency road clearance, fallen hazards, and traffic obstruction', activeOfficers: 8, defaultSlaHours: 12 }
];

const INITIAL_USERS = [
  {
    id: 'user-1',
    name: 'Aditi Sharma',
    email: 'citizen@roadguard.ai',
    mobile: '9876543210',
    role: 'citizen',
    preferredLanguage: 'en',
    passwordHash: bcrypt.hashSync('Citizen@123', 10)
  },
  {
    id: 'user-2',
    name: 'Inspector Rajesh Kumar',
    email: 'officer@roadguard.ai',
    mobile: '9876543211',
    role: 'officer',
    department: 'PWD / Roads Department',
    badgeNumber: 'PWD-9941',
    preferredLanguage: 'en',
    passwordHash: bcrypt.hashSync('Officer@123', 10)
  },
  {
    id: 'user-3',
    name: 'Commissioner Sarah Vance',
    email: 'admin@roadguard.ai',
    mobile: '9876543212',
    role: 'admin',
    adminId: 'ADM-1001',
    department: 'Municipal Administration',
    preferredLanguage: 'en',
    passwordHash: bcrypt.hashSync('Admin@123', 10)
  }
];

const getSeedComplaints = () => {
  const now = new Date();

  // Helper for relative hours
  const hoursAgo = (h) => new Date(now.getTime() - h * 60 * 60 * 1000);
  const hoursAhead = (h) => new Date(now.getTime() + h * 60 * 60 * 1000);

  return [
    {
      id: 'RG-2026-0001',
      complaintId: 'RG-2026-0001',
      description: 'Deep hazardous pothole in central lane, causing vehicle swerving and near collisions.',
      issueType: 'Pothole',
      imageUrl: ROAD_IMAGES.potholeDeep,
      latitude: 12.9716,
      longitude: 77.5946,
      address: 'MG Road Junction, Ward 4',
      status: 'Assigned',
      severity: 'Critical',
      riskScore: 94,
      aiConfidence: 96.2,
      aiDetectedIssue: 'Critical Multi-Lane Pothole Crater (>12cm depth)',
      aiReasoning: 'AI computer vision detected severe depression in primary vehicular lane. High rollover and suspension collapse risk.',
      hazardFactors: ['Arterial high-speed corridor', 'Nighttime shadow hazard', 'Depth estimated 14cm'],
      possibleDuplicate: false,
      department: 'PWD / Roads Department',
      priority: 'P1 - Critical',
      createdAt: hoursAgo(5),
      deadline: hoursAhead(7), // 12h SLA total
      escalated: false,
      reportedBy: 'Aditi Sharma',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(5), note: 'Citizen submitted photo with GPS pin.' },
        { stage: 'AI Triaged', status: 'AI Verified', timestamp: hoursAgo(4.9), note: 'Vision model classified Critical Pothole (96.2% confidence).' },
        { stage: 'Department Assigned', status: 'Assigned', timestamp: hoursAgo(4.5), note: 'Auto-routed to PWD / Roads Dept with P1 priority.' }
      ]
    },
    {
      id: 'RG-2026-0002',
      complaintId: 'RG-2026-0002',
      description: 'Severe waterlogging overflowing onto pedestrian sidewalk after rain. Drainage completely blocked.',
      issueType: 'Waterlogging',
      imageUrl: ROAD_IMAGES.waterloggingSevere,
      latitude: 12.9810,
      longitude: 77.6010,
      address: 'Commercial Street Crossway, Ward 7',
      status: 'In Progress',
      severity: 'Critical',
      riskScore: 91,
      aiConfidence: 95.8,
      aiDetectedIssue: 'Severe Waterlogging / Drainage Overflow',
      aiReasoning: 'Standing water covering 75% of roadway width. Risk of electrical ground faults and vehicle engine stall.',
      hazardFactors: ['Storm inlet blockage', 'Bus route impacted', 'Water depth > 18cm'],
      possibleDuplicate: false,
      department: 'Stormwater / Drainage Department',
      priority: 'P1 - Critical',
      createdAt: hoursAgo(8),
      deadline: hoursAhead(4),
      escalated: false,
      reportedBy: 'Karthik Rao',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(8), note: 'Reported by local merchant.' },
        { stage: 'AI Triaged', status: 'AI Verified', timestamp: hoursAgo(7.9), note: 'AI classified stormwater drainage failure.' },
        { stage: 'Department Assigned', status: 'Assigned', timestamp: hoursAgo(7.5), note: 'Assigned to Stormwater Team 2.' },
        { stage: 'Work Started', status: 'In Progress', timestamp: hoursAgo(2), note: 'Drainage suction truck deployed to site.' }
      ]
    },
    {
      id: 'RG-2026-0003',
      complaintId: 'RG-2026-0003',
      description: 'Substantial pothole near bus terminal entrance.',
      issueType: 'Pothole',
      imageUrl: ROAD_IMAGES.potholeMedium,
      latitude: 12.9650,
      longitude: 77.6080,
      address: 'Richmond Circle Terminal Gate, Ward 5',
      status: 'In Progress',
      severity: 'High',
      riskScore: 78,
      aiConfidence: 93.1,
      aiDetectedIssue: 'Pothole (Deep Asphalt Crater)',
      aiReasoning: 'Pothole located in transit deceleration zone.',
      hazardFactors: ['Heavy bus axle loads', 'Pedestrian zebra crossing within 20m'],
      possibleDuplicate: false,
      department: 'PWD / Roads Department',
      priority: 'P2 - High',
      createdAt: hoursAgo(18),
      deadline: hoursAhead(6),
      escalated: false,
      reportedBy: 'Vikram Mehta',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(18), note: 'Complaint logged via mobile web.' },
        { stage: 'AI Triaged', status: 'AI Verified', timestamp: hoursAgo(17.9), note: 'AI verified severity as High.' },
        { stage: 'Work Started', status: 'In Progress', timestamp: hoursAgo(3), note: 'Road repair crew on-site with cold-mix asphalt.' }
      ]
    },
    {
      id: 'RG-2026-0004',
      complaintId: 'RG-2026-0004',
      description: 'Big pothole right at Richmond Circle bus stand entrance, cars getting stuck.',
      issueType: 'Pothole',
      imageUrl: ROAD_IMAGES.potholeMedium,
      latitude: 12.9651, // ~12 meters from RG-2026-0003!
      longitude: 77.6081,
      address: 'Richmond Circle Bus Entry, Ward 5',
      status: 'Assigned',
      severity: 'High',
      riskScore: 76,
      aiConfidence: 92.5,
      aiDetectedIssue: 'Pothole (Deep Asphalt Crater)',
      aiReasoning: 'Duplicate defect detected. Geographic proximity within 12 meters of active complaint RG-2026-0003.',
      hazardFactors: ['Transit zone congestion'],
      possibleDuplicate: true,
      duplicateOf: 'RG-2026-0003',
      duplicateDistance: 12,
      department: 'PWD / Roads Department',
      priority: 'P2 - High',
      createdAt: hoursAgo(2),
      deadline: hoursAhead(22),
      escalated: false,
      reportedBy: 'Sunita Patel',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(2), note: 'Reported by commuter.' },
        { stage: 'AI Analysis', status: 'AI Verified', timestamp: hoursAgo(1.9), note: 'AI flagged potential duplicate of RG-2026-0003 (12m proximity).' }
      ]
    },
    {
      id: 'RG-2026-0005',
      complaintId: 'RG-2026-0005',
      description: 'Large bough from street tree broke during windstorm, blocking entire lane.',
      issueType: 'Road Obstruction',
      imageUrl: ROAD_IMAGES.obstructionTree,
      latitude: 12.9750,
      longitude: 77.5850,
      address: 'Cubbon Park West Perimeter, Ward 2',
      status: 'In Progress',
      severity: 'High',
      riskScore: 82,
      aiConfidence: 94.7,
      aiDetectedIssue: 'Road Obstruction / Fallen Tree Bough',
      aiReasoning: 'Substantial tree limb obstructing driving lane. Two-wheeler hazard.',
      hazardFactors: ['Full right-hand lane blocked', 'Poor evening illumination'],
      possibleDuplicate: false,
      department: 'Municipal Enforcement',
      priority: 'P2 - High',
      createdAt: hoursAgo(10),
      deadline: hoursAhead(14),
      escalated: false,
      reportedBy: 'Officer Rao (Patrol)',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(10), note: 'Logged during routine civic patrol.' },
        { stage: 'Enforcement Dispatched', status: 'In Progress', timestamp: hoursAgo(2), note: 'Chainsaw clearance squad arriving.' }
      ]
    },
    {
      id: 'RG-2026-0006',
      complaintId: 'RG-2026-0006',
      description: 'Critical road collapse near metro pillar excavation, deadline passed without response!',
      issueType: 'Damaged Road',
      imageUrl: ROAD_IMAGES.damagedRoad,
      latitude: 12.9550,
      longitude: 77.5750,
      address: 'South End Main Blvd, Ward 9',
      status: 'Escalated',
      severity: 'Critical',
      riskScore: 98,
      aiConfidence: 98.4,
      aiDetectedIssue: 'Critical Structural Pavement Collapse',
      aiReasoning: 'Structural road bed cave-in adjacent to high-traffic corridor.',
      hazardFactors: ['Immediate rollover hazard', 'Metro pillar foundation adjacent', 'Deadline breached by 6 hours'],
      possibleDuplicate: false,
      department: 'PWD / Roads Department',
      priority: 'P1 - Critical',
      createdAt: hoursAgo(20),
      deadline: hoursAgo(8), // Overdue!
      escalated: true,
      escalationReason: 'Complaint escalated due to missed deadline.',
      reportedBy: 'Metro Safety Marshall',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(20), note: 'Critical alert submitted.' },
        { stage: 'AI Triaged', status: 'AI Verified', timestamp: hoursAgo(19.9), note: 'Emergency classification (98.4% confidence).' },
        { stage: 'Assigned', status: 'Assigned', timestamp: hoursAgo(19.5), note: 'Routed to PWD Emergency Team.' },
        { stage: 'SLA Breach', status: 'Escalated', timestamp: hoursAgo(8), note: 'SLA expired without work commencement. Escalated to Municipal Commissioner.' }
      ]
    },
    {
      id: 'RG-2026-0007',
      complaintId: 'RG-2026-0007',
      description: 'Dangerous pothole repaired by municipal crew. AI verified resolution with before & after image proof.',
      issueType: 'Pothole',
      imageUrl: ROAD_IMAGES.potholeDeep,
      beforeImage: ROAD_IMAGES.potholeDeep,
      afterImage: ROAD_IMAGES.repairedRoad,
      latitude: 12.9880,
      longitude: 77.5920,
      address: 'Palace Cross Road, Ward 1',
      status: 'Resolved',
      severity: 'High',
      riskScore: 72,
      aiConfidence: 94.0,
      aiDetectedIssue: 'Pothole (Repaired)',
      aiReasoning: 'Original pothole filled with hot-mix bitumen. Surface level flush.',
      hazardFactors: ['Resolved'],
      possibleDuplicate: false,
      department: 'PWD / Roads Department',
      priority: 'P2 - High',
      createdAt: hoursAgo(30),
      deadline: hoursAgo(6),
      escalated: false,
      repairNotes: 'Crater excavated, hot-mix asphalt filled, compacted with 2-ton vibratory roller, seams bitumen sealed.',
      repairSubmittedAt: hoursAgo(4),
      verificationScore: 94,
      verificationStatus: 'VERIFIED',
      verificationDetails: {
        surfaceLeveling: { passed: true, score: 95, note: 'Asphalt flush with road grade.' },
        debrisClearance: { passed: true, score: 98, note: 'Site fully cleared.' },
        edgeSealing: { passed: true, score: 92, note: 'Water-impermeable seal verified.' },
        structuralCompaction: { passed: true, score: 91, note: 'Density standard met.' }
      },
      reportedBy: 'Arun Kumar',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(30), note: 'Complaint logged.' },
        { stage: 'Work Commenced', status: 'In Progress', timestamp: hoursAgo(12), note: 'Asphalt crew deployed.' },
        { stage: 'Repair Uploaded', status: 'Repair Submitted', timestamp: hoursAgo(4), note: 'Officer submitted after-repair photo.' },
        { stage: 'AI Verified', status: 'Resolved', timestamp: hoursAgo(3.8), note: 'AI Repair Verification Engine verified patch (94% score). Closed.' }
      ]
    },
    {
      id: 'RG-2026-0008',
      complaintId: 'RG-2026-0008',
      description: 'Pothole repaired on Ring Road. Pending municipal AI verification demo!',
      issueType: 'Pothole',
      imageUrl: ROAD_IMAGES.potholeMedium,
      beforeImage: ROAD_IMAGES.potholeMedium,
      afterImage: ROAD_IMAGES.repairedRoad,
      latitude: 12.9600,
      longitude: 77.6400,
      address: 'Intermediate Ring Road, Ward 12',
      status: 'Verification Pending',
      severity: 'High',
      riskScore: 75,
      aiConfidence: 92.0,
      aiDetectedIssue: 'Pothole Defect',
      aiReasoning: 'Awaiting AI before/after image comparison validation.',
      hazardFactors: ['Fast-moving traffic'],
      possibleDuplicate: false,
      department: 'PWD / Roads Department',
      priority: 'P2 - High',
      createdAt: hoursAgo(14),
      deadline: hoursAhead(10),
      escalated: false,
      repairNotes: 'Patch applied by Crew Delta. Ready for automated verification.',
      repairSubmittedAt: hoursAgo(0.5),
      verificationScore: 0,
      verificationStatus: 'Pending',
      reportedBy: 'Naveen Swamy',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(14), note: 'Reported by motorist.' },
        { stage: 'In Progress', status: 'In Progress', timestamp: hoursAgo(6), note: 'Road repair underway.' },
        { stage: 'Repair Submitted', status: 'Verification Pending', timestamp: hoursAgo(0.5), note: 'Officer submitted after-image. Awaiting AI verification.' }
      ]
    },
    {
      id: 'RG-2026-0009',
      complaintId: 'RG-2026-0009',
      description: 'Extensive alligator cracking and asphalt rutting stretching over 40 meters.',
      issueType: 'Damaged Road',
      imageUrl: ROAD_IMAGES.damagedRoad,
      latitude: 12.9400,
      longitude: 77.6200,
      address: 'Koramangala 80ft Road, Ward 8',
      status: 'Assigned',
      severity: 'Medium',
      riskScore: 62,
      aiConfidence: 89.2,
      aiDetectedIssue: 'Damaged Road (Alligator Cracking & Fatigue)',
      aiReasoning: 'Sub-base pavement fatigue requires resurfacing before monsoon.',
      hazardFactors: ['Pavement raveling', 'Heavy monsoon vulnerability'],
      possibleDuplicate: false,
      department: 'Roads Department',
      priority: 'P3 - Medium',
      createdAt: hoursAgo(16),
      deadline: hoursAhead(32),
      escalated: false,
      reportedBy: 'Deepa Sen',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(16), note: 'Submitted via citizen portal.' },
        { stage: 'AI Triaged', status: 'AI Verified', timestamp: hoursAgo(15.8), note: 'Classified Medium Severity.' },
        { stage: 'Assigned', status: 'Assigned', timestamp: hoursAgo(15.2), note: 'Scheduled with Roads Department.' }
      ]
    },
    {
      id: 'RG-2026-0010',
      complaintId: 'RG-2026-0010',
      description: 'Stormwater drain grate dislodged, causing huge water pool and pedestrian hazard.',
      issueType: 'Waterlogging',
      imageUrl: ROAD_IMAGES.waterlogging,
      latitude: 12.9900,
      longitude: 77.5600,
      address: 'Malleshwaram 8th Cross, Ward 3',
      status: 'Escalated',
      severity: 'High',
      riskScore: 85,
      aiConfidence: 94.1,
      aiDetectedIssue: 'Waterlogging / Dislodged Drain Grate',
      aiReasoning: 'Dislodged iron grate creating submerged puncture hazard.',
      hazardFactors: ['Submerged open drain', 'Pedestrian school crossing nearby', 'Deadline missed'],
      possibleDuplicate: false,
      department: 'Stormwater / Drainage Department',
      priority: 'P2 - High',
      createdAt: hoursAgo(30),
      deadline: hoursAgo(6), // Overdue!
      escalated: true,
      escalationReason: 'Complaint escalated due to missed deadline.',
      reportedBy: 'Subhash Chandra',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(30), note: 'Reported.' },
        { stage: 'Assigned', status: 'Assigned', timestamp: hoursAgo(29), note: 'Assigned to Stormwater Dept.' },
        { stage: 'Escalated', status: 'Escalated', timestamp: hoursAgo(6), note: 'Breached 24h deadline. Escalated to Commissioner.' }
      ]
    },
    {
      id: 'RG-2026-0011',
      complaintId: 'RG-2026-0011',
      description: 'Fallen construction metal debris and bricks scattered across two-wheeler lane.',
      issueType: 'Road Obstruction',
      imageUrl: ROAD_IMAGES.obstructionDebris,
      latitude: 12.9250,
      longitude: 77.5900,
      address: 'Bannerghatta Road Flyover Exit, Ward 11',
      status: 'Submitted',
      severity: 'Medium',
      riskScore: 59,
      aiConfidence: 90.3,
      aiDetectedIssue: 'Road Obstruction / Construction Rubble',
      aiReasoning: 'Scattered bricks and loose debris on flyover ramp.',
      hazardFactors: ['Skid risk for bikes'],
      possibleDuplicate: false,
      department: 'Municipal Enforcement',
      priority: 'P3 - Medium',
      createdAt: hoursAgo(1),
      deadline: hoursAhead(47),
      escalated: false,
      reportedBy: 'Gaurav Jain',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(1), note: 'Fresh report from citizen mobile camera.' }
      ]
    },
    {
      id: 'RG-2026-0012',
      complaintId: 'RG-2026-0012',
      description: 'Minor shoulder erosion and hairline pavement cracking along residential side street.',
      issueType: 'Other',
      imageUrl: ROAD_IMAGES.minorCrack,
      latitude: 12.9320,
      longitude: 77.6150,
      address: 'BTM 2nd Stage 16th Main, Ward 10',
      status: 'Assigned',
      severity: 'Low',
      riskScore: 28,
      aiConfidence: 87.5,
      aiDetectedIssue: 'Minor Shoulder Pavement Wear',
      aiReasoning: 'Low-speed residential zone. No immediate disruption to vehicle transit.',
      hazardFactors: ['Non-arterial residential lane'],
      possibleDuplicate: false,
      department: 'Roads Department',
      priority: 'P4 - Low',
      createdAt: hoursAgo(12),
      deadline: hoursAhead(60),
      escalated: false,
      reportedBy: 'Pooja Iyer',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(12), note: 'Reported.' },
        { stage: 'AI Triaged', status: 'AI Verified', timestamp: hoursAgo(11.9), note: 'Classified Low Priority (P4).' }
      ]
    },
    {
      id: 'RG-2026-0013',
      complaintId: 'RG-2026-0013',
      description: 'Major water leakage from municipal main line creating massive road ponding.',
      issueType: 'Waterlogging',
      imageUrl: ROAD_IMAGES.waterloggingSevere,
      latitude: 12.9680,
      longitude: 77.5670,
      address: 'Chamarajpet 5th Main, Ward 6',
      status: 'In Progress',
      severity: 'Critical',
      riskScore: 93,
      aiConfidence: 96.0,
      aiDetectedIssue: 'Pipe Burst / Road Flooding',
      aiReasoning: 'Pressurized water pipe fracture causing road flooding and sub-grade erosion.',
      hazardFactors: ['Foundation undermining', 'Loss of potable water', 'Traffic stall'],
      possibleDuplicate: false,
      department: 'Stormwater / Drainage Department',
      priority: 'P1 - Critical',
      createdAt: hoursAgo(4),
      deadline: hoursAhead(8),
      escalated: false,
      reportedBy: 'Ward Councillor Office',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(4), note: 'Emergency notification.' },
        { stage: 'Team Dispatched', status: 'In Progress', timestamp: hoursAgo(1.5), note: 'Water supply valve shut off; dewatering underway.' }
      ]
    },
    {
      id: 'RG-2026-0014',
      complaintId: 'RG-2026-0014',
      description: 'Dangerous pothole repaired and resurfaced last week. High durability recorded.',
      issueType: 'Pothole',
      imageUrl: ROAD_IMAGES.potholeMedium,
      beforeImage: ROAD_IMAGES.potholeMedium,
      afterImage: ROAD_IMAGES.repairedRoad,
      latitude: 12.9840,
      longitude: 77.6200,
      address: 'Old Airport Road Junction, Ward 13',
      status: 'Resolved',
      severity: 'Medium',
      riskScore: 54,
      aiConfidence: 91.0,
      aiDetectedIssue: 'Pothole (Repaired)',
      aiReasoning: 'Bituminous leveling completed.',
      hazardFactors: ['Resolved'],
      possibleDuplicate: false,
      department: 'PWD / Roads Department',
      priority: 'P3 - Medium',
      createdAt: hoursAgo(48),
      deadline: hoursAgo(24),
      escalated: false,
      repairNotes: 'Standard patch completed by Ward 13 PWD contractor.',
      repairSubmittedAt: hoursAgo(22),
      verificationScore: 92,
      verificationStatus: 'VERIFIED',
      verificationDetails: {
        surfaceLeveling: { passed: true, score: 93, note: 'Level within 2mm tolerance.' },
        debrisClearance: { passed: true, score: 96, note: 'Clean.' },
        edgeSealing: { passed: true, score: 90, note: 'Joints sealed.' }
      },
      reportedBy: 'Sanjay Dutt',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(48), note: 'Reported.' },
        { stage: 'Completed', status: 'Resolved', timestamp: hoursAgo(20), note: 'AI Verified & Closed.' }
      ]
    },
    {
      id: 'RG-2026-0015',
      complaintId: 'RG-2026-0015',
      description: 'Overdue high-risk road subsidence near bridge embankment, requiring immediate municipal engineering inspection.',
      issueType: 'Damaged Road',
      imageUrl: ROAD_IMAGES.damagedRoad,
      latitude: 12.9520,
      longitude: 77.5890,
      address: 'Lalbagh Southern Overpass, Ward 4',
      status: 'Escalated',
      severity: 'High',
      riskScore: 88,
      aiConfidence: 95.3,
      aiDetectedIssue: 'Embankment Subsidence & Asphalt Shear',
      aiReasoning: 'Lateral shear fissures indicating bridge approach settlement.',
      hazardFactors: ['Bridge transition bump', 'Missed response window', 'Bus corridor'],
      possibleDuplicate: false,
      department: 'PWD / Roads Department',
      priority: 'P2 - High',
      createdAt: hoursAgo(36),
      deadline: hoursAgo(12), // Overdue!
      escalated: true,
      escalationReason: 'Complaint escalated due to missed deadline.',
      reportedBy: 'Civic Inspector Ramesh',
      timeline: [
        { stage: 'Reported', status: 'Submitted', timestamp: hoursAgo(36), note: 'Logged during inspection.' },
        { stage: 'Overdue Alert', status: 'Escalated', timestamp: hoursAgo(12), note: 'Exceeded 24h SLA. Marked ESCALATED for Commissioner review.' }
      ]
    }
  ];
};

async function seedDatabase() {
  console.log('🌱 [Seed] Seeding database with 15 rich realistic complaints...');

  // Reset collections
  await Complaint.deleteMany({});
  const complaints = getSeedComplaints();
  await Complaint.insertMany(complaints);

  await Department.deleteMany({});
  await Department.insertMany(INITIAL_DEPARTMENTS);

  await User.deleteMany({});
  await User.insertMany(INITIAL_USERS);

  store.data.departments = INITIAL_DEPARTMENTS;
  store.data.users = INITIAL_USERS;
  store.save();

  console.log(`✅ [Seed] Successfully seeded ${complaints.length} complaints, ${INITIAL_DEPARTMENTS.length} departments, and ${INITIAL_USERS.length} users into MongoDB Atlas & local mirror!`);
  return { complaintsCount: complaints.length };
}

// Allow direct CLI execution: `node seed/seedData.js`
if (require.main === module) {
  const { connectDB } = require('../config/db');
  connectDB().then(() => {
    seedDatabase().then(() => {
      console.log('🎉 Seed script complete.');
      process.exit(0);
    });
  });
}

module.exports = {
  seedDatabase,
  getSeedComplaints,
  ROAD_IMAGES,
  INITIAL_DEPARTMENTS,
  INITIAL_USERS
};
