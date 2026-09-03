const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const { generateToken } = require('../middleware/authMiddleware');

/**
 * Sanitizes user object to strip password hash
 */
function sanitizeUser(user) {
  if (!user) return null;
  const sanitized = { ...user };
  delete sanitized.passwordHash;
  delete sanitized.password;
  return sanitized;
}

/**
 * Citizen Registration
 * POST /api/auth/register
 */
async function registerCitizen(req, res) {
  try {
    const { name, mobile, email, password, preferredLanguage } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!mobile || !mobile.trim()) {
      return res.status(400).json({ success: false, message: 'Mobile number is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.trim();

    // Check if user with email or mobile already exists
    const existing = await User.findByEmailOrMobile(cleanEmail) || await User.findByEmailOrMobile(cleanMobile);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or mobile number already exists.'
      });
    }

    const passwordHash = await User.hashPassword(password);

    const newUser = await User.create({
      id: `usr-${uuidv4().substring(0, 8)}`,
      name: name.trim(),
      email: cleanEmail,
      mobile: cleanMobile,
      passwordHash,
      role: 'citizen',
      preferredLanguage: preferredLanguage || 'en',
      createdAt: new Date()
    });

    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Registration failed. Please try again.'
    });
  }
}

/**
 * Citizen Login
 * POST /api/auth/login
 */
async function loginCitizen(req, res) {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !identifier.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your mobile number or email and password.'
      });
    }

    const user = await User.findByEmailOrMobile(identifier.trim());
    if (!user || user.role !== 'citizen') {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile/email or password.'
      });
    }

    const isValid = await User.comparePassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile/email or password.'
      });
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      message: 'Citizen login successful.',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Citizen login error:', err);
    return res.status(500).json({ success: false, message: 'Authentication error. Please try again.' });
  }
}

/**
 * Municipal Officer Login
 * POST /api/auth/officer-login
 */
async function loginOfficer(req, res) {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !identifier.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your Employee ID or email and password.'
      });
    }

    const user = await User.findByBadgeOrEmail(identifier.trim());
    if (!user || user.role !== 'officer') {
      return res.status(401).json({
        success: false,
        message: 'Invalid officer credentials. Authorized municipal personnel only.'
      });
    }

    const isValid = await User.comparePassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid officer credentials. Please check your password.'
      });
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      message: 'Municipal officer authenticated successfully.',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Officer login error:', err);
    return res.status(500).json({ success: false, message: 'Authentication error. Please try again.' });
  }
}

/**
 * Municipal Admin Login
 * POST /api/auth/admin-login
 */
async function loginAdmin(req, res) {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !identifier.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your Admin ID or email and password.'
      });
    }

    const user = await User.findByAdminIdOrEmail(identifier.trim());
    if (!user || user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials. Authorized municipal personnel only.'
      });
    }

    const isValid = await User.comparePassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials. Access restricted.'
      });
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      message: 'Administrator authenticated successfully.',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ success: false, message: 'Authentication error. Please try again.' });
  }
}

/**
 * Get Current User Profile (Session check)
 * GET /api/auth/me
 */
async function getMe(req, res) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User record not found.' });
    }

    return res.json({
      success: true,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('getMe error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve user profile.' });
  }
}

/**
 * Logout
 * POST /api/auth/logout
 */
async function logout(req, res) {
  return res.json({
    success: true,
    message: 'Session terminated. Logged out successfully.'
  });
}

module.exports = {
  registerCitizen,
  loginCitizen,
  loginOfficer,
  loginAdmin,
  getMe,
  logout
};
