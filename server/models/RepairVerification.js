const mongoose = require('mongoose');
const db = require('../config/db');
const store = require('./store');

const isConnected = () => mongoose.connection.readyState === 1 || db.isMongoConnected;

const RepairVerificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  complaintId: { type: String, required: true },
  beforeImage: { type: String, required: true },
  afterImage: { type: String, required: true },
  verificationScore: { type: Number, required: true }, // 0 to 100
  status: {
    type: String,
    enum: ['VERIFIED', 'REPAIR INSUFFICIENT'],
    required: true
  },
  aiModelVersion: { type: String, default: 'RoadGuard-CV-Verify-v2.4' },
  metrics: {
    surfaceFlatnessScore: { type: Number, default: 94 },
    edgeSealingScore: { type: Number, default: 91 },
    debrisClearanceScore: { type: Number, default: 98 },
    structuralIntegrity: { type: Number, default: 93 }
  },
  verifiedAt: { type: Date, default: Date.now },
  notes: { type: String, default: '' }
});

const MongoRepairVerification = mongoose.model('RepairVerification', RepairVerificationSchema);

const RepairVerification = {
  schema: RepairVerificationSchema,
  model: MongoRepairVerification,

  async find(filter = {}) {
    if (isConnected()) {
      try {
        return await MongoRepairVerification.find(filter).lean();
      } catch (e) {
        console.error('MongoRepairVerification find error:', e.message);
      }
    }
    return store.data.repairVerifications.filter(r => {
      return Object.entries(filter).every(([k, v]) => r[k] === v);
    });
  },

  async findOne(filter = {}) {
    if (isConnected()) {
      try {
        return await MongoRepairVerification.findOne(filter).lean();
      } catch (e) {
        console.error('MongoRepairVerification findOne error:', e.message);
      }
    }
    return store.data.repairVerifications.find(r => {
      return Object.entries(filter).every(([k, v]) => r[k] === v);
    }) || null;
  },

  async create(record) {
    if (isConnected()) {
      try {
        const created = await MongoRepairVerification.create(record);
        const obj = created.toObject();
        store.data.repairVerifications.unshift(obj);
        store.save();
        return obj;
      } catch (e) {
        console.error('MongoRepairVerification create error:', e.message);
      }
    }
    store.data.repairVerifications.unshift(record);
    store.save();
    return record;
  },

  async deleteMany(filter = {}) {
    if (isConnected()) {
      try {
        await MongoRepairVerification.deleteMany(filter);
      } catch (e) {
        console.error('MongoRepairVerification deleteMany error:', e.message);
      }
    }
    store.data.repairVerifications = [];
    store.save();
    return { acknowledged: true };
  }
};

module.exports = RepairVerification;
