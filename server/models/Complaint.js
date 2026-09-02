const mongoose = require('mongoose');
const db = require('../config/db');
const store = require('./store');

const isConnected = () => mongoose.connection.readyState === 1 || db.isMongoConnected;

const ComplaintSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  complaintId: { type: String },
  description: { type: String, required: true },
  issueType: {
    type: String,
    enum: ['Pothole', 'Damaged Road', 'Waterlogging', 'Road Obstruction', 'Other'],
    required: true
  },
  imageUrl: { type: String, required: true },
  videoUrl: { type: String, default: '' },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  address: { type: String, default: 'Unspecified Civic Location' },
  status: {
    type: String,
    enum: [
      'Submitted',
      'AI Verified',
      'Assigned',
      'In Progress',
      'Repair Submitted',
      'Verification Pending',
      'Resolved',
      'Escalated',
      'Rework Required'
    ],
    default: 'Submitted'
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  riskScore: { type: Number, min: 0, max: 100, default: 50 },
  aiConfidence: { type: Number, min: 0, max: 100, default: 90 },
  aiDetectedIssue: { type: String, default: '' },
  aiReasoning: { type: String, default: '' },
  hazardFactors: [{ type: String }],
  possibleDuplicate: { type: Boolean, default: false },
  duplicateOf: { type: String, default: null },
  duplicateDistance: { type: Number, default: null },
  department: {
    type: String,
    default: 'PWD / Roads Department'
  },
  priority: {
    type: String,
    enum: ['P1 - Critical', 'P2 - High', 'P3 - Medium', 'P4 - Low'],
    default: 'P3 - Medium'
  },
  deadline: { type: Date },
  escalated: { type: Boolean, default: false },
  escalationReason: { type: String, default: '' },
  beforeImage: { type: String, default: '' },
  afterImage: { type: String, default: '' },
  repairNotes: { type: String, default: '' },
  repairSubmittedAt: { type: Date, default: null },
  verificationScore: { type: Number, default: 0 },
  verificationStatus: {
    type: String,
    enum: ['Pending', 'VERIFIED', 'REPAIR INSUFFICIENT'],
    default: 'Pending'
  },
  verificationDetails: { type: mongoose.Schema.Types.Mixed, default: {} },
  timeline: [
    {
      stage: { type: String },
      status: { type: String },
      timestamp: { type: Date, default: Date.now },
      note: { type: String }
    }
  ],
  reportedBy: { type: String, default: 'Citizen User' },
  createdAt: { type: Date, default: Date.now }
});

const MongoComplaint = mongoose.model('Complaint', ComplaintSchema);

// Hybrid Data Layer: Routes through Mongoose when live, or fallback store when offline
const Complaint = {
  schema: ComplaintSchema,
  model: MongoComplaint,

  async find(filter = {}) {
    if (isConnected()) {
      try {
        const query = {};
        if (filter.status) query.status = filter.status;
        if (filter.severity) query.severity = filter.severity;
        if (filter.department) query.department = filter.department;
        if (filter.escalated !== undefined) query.escalated = filter.escalated;
        return await MongoComplaint.find(query).sort({ createdAt: -1 }).lean();
      } catch (e) {
        console.error('Mongo find error, using store fallback:', e.message);
      }
    }
    let list = [...store.data.complaints];
    if (filter.status) {
      if (filter.status === 'Overdue') {
        const now = new Date();
        list = list.filter(c => c.status !== 'Resolved' && new Date(c.deadline) < now);
      } else {
        list = list.filter(c => c.status === filter.status);
      }
    }
    if (filter.severity) {
      list = list.filter(c => c.severity === filter.severity);
    }
    if (filter.department) {
      list = list.filter(c => c.department === filter.department);
    }
    if (filter.escalated !== undefined) {
      list = list.filter(c => Boolean(c.escalated) === Boolean(filter.escalated));
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findById(id) {
    if (isConnected()) {
      try {
        const doc = await MongoComplaint.findOne({
          $or: [
            { id },
            { complaintId: id },
            { _id: mongoose.isValidObjectId(id) ? id : null }
          ]
        }).lean();
        if (doc) return doc;
      } catch (e) {
        console.error('Mongo findById error, using store fallback:', e.message);
      }
    }
    return store.data.complaints.find(c => c.id === id || c._id === id || c.complaintId === id) || null;
  },

  async findOne(query) {
    if (isConnected()) {
      try {
        return await MongoComplaint.findOne(query).lean();
      } catch (e) {
        console.error('Mongo findOne error, using store fallback:', e.message);
      }
    }
    return store.data.complaints.find(c => {
      return Object.entries(query).every(([k, v]) => c[k] === v);
    }) || null;
  },

  async create(data) {
    const complaintObj = {
      ...data,
      id: data.id || data.complaintId,
      complaintId: data.complaintId || data.id,
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      deadline: data.deadline ? new Date(data.deadline) : null
    };

    if (isConnected()) {
      try {
        const created = await MongoComplaint.create(complaintObj);
        const obj = created.toObject();
        // Also keep memory store synced
        store.data.complaints.unshift(obj);
        store.save();
        return obj;
      } catch (e) {
        console.error('Mongo create error, falling back to store:', e.message);
      }
    }

    store.data.complaints.unshift(complaintObj);
    store.save();
    return complaintObj;
  },

  async findByIdAndUpdate(id, update, options = { new: true }) {
    if (isConnected()) {
      try {
        const updated = await MongoComplaint.findOneAndUpdate(
          {
            $or: [
              { id },
              { complaintId: id },
              { _id: mongoose.isValidObjectId(id) ? id : null }
            ]
          },
          update,
          options
        ).lean();
        if (updated) {
          // Update in local store mirror as well
          const idx = store.data.complaints.findIndex(c => c.id === id || c._id === id || c.complaintId === id);
          if (idx !== -1) {
            store.data.complaints[idx] = updated;
            store.save();
          }
          return updated;
        }
      } catch (e) {
        console.error('Mongo update error, using store fallback:', e.message);
      }
    }

    const idx = store.data.complaints.findIndex(c => c.id === id || c._id === id || c.complaintId === id);
    if (idx !== -1) {
      const existing = store.data.complaints[idx];
      const merged = { ...existing, ...update };
      if (update.$push && update.$push.timeline) {
        merged.timeline = [...(existing.timeline || []), update.$push.timeline];
      }
      store.data.complaints[idx] = merged;
      store.save();
      return merged;
    }
    return null;
  },

  async countDocuments(filter = {}) {
    if (isConnected()) {
      try {
        return await MongoComplaint.countDocuments(filter);
      } catch (e) {
        console.error('Mongo count error, using store fallback:', e.message);
      }
    }
    const results = await this.find(filter);
    return results.length;
  },

  async deleteMany(filter = {}) {
    if (isConnected()) {
      try {
        await MongoComplaint.deleteMany(filter);
      } catch (e) {
        console.error('Mongo delete error:', e.message);
      }
    }
    store.data.complaints = [];
    store.save();
    return { acknowledged: true };
  },

  async insertMany(items) {
    if (isConnected()) {
      try {
        await MongoComplaint.insertMany(items);
      } catch (e) {
        console.error('Mongo insertMany error, using store fallback:', e.message);
      }
    }
    store.data.complaints = [...items];
    store.save();
    return items;
  }
};

module.exports = Complaint;
