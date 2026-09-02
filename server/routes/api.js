const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const complaintController = require('../controllers/complaintController');
const dashboardController = require('../controllers/dashboardController');
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');
const Department = require('../models/Department');
const User = require('../models/User');

// Configure Multer for local uploads
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// ==========================================
// Authentication Routes
// ==========================================
router.post('/auth/register', authController.registerCitizen);
router.post('/auth/login', authController.loginCitizen);
router.post('/auth/officer-login', authController.loginOfficer);
router.post('/auth/admin-login', authController.loginAdmin);
router.get('/auth/me', verifyToken, authController.getMe);
router.post('/auth/logout', authController.logout);

// ==========================================
// Complaints Routes
// ==========================================
router.get('/complaints', complaintController.getComplaints);
router.post('/complaints', upload.single('image'), complaintController.createComplaint);

// Specialized queries before /:id param route
router.get('/complaints/overdue', (req, res, next) => {
  req.query.overdue = 'true';
  complaintController.getComplaints(req, res, next);
});

router.get('/complaints/escalated', (req, res, next) => {
  req.query.escalated = 'true';
  complaintController.getComplaints(req, res, next);
});

router.post('/complaints/analyze-image', upload.single('image'), complaintController.analyzeImageStandalone);

// Single Complaint by ID & Lifecycle Actions
router.get('/complaints/:id', complaintController.getComplaintById);
router.put('/complaints/:id', complaintController.updateComplaint);
router.post('/complaints/:id/start-work', complaintController.startWork);
router.post('/complaints/:id/repair', upload.single('afterImage'), complaintController.submitRepair);
router.post('/complaints/:id/verify', complaintController.verifyRepair);

// Dashboard Statistics
router.get('/dashboard/stats', dashboardController.getStats);

// Municipal metadata
router.get('/departments', async (req, res) => {
  try {
    const departments = await Department.find();
    res.json({ success: true, data: departments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Demo Mode Endpoints
router.post('/demo/seed', complaintController.seedDemoData);
router.post('/demo/simulate-overdue/:id', complaintController.simulateOverdue);
router.post('/demo/simulate-duplicate', complaintController.simulateDuplicate);

module.exports = router;
