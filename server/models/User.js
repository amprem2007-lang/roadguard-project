const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const store = require('./store');

const isConnected = () => mongoose.connection.readyState === 1 || db.isMongoConnected;

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  mobile: { type: String, default: '', trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['citizen', 'officer', 'admin'], default: 'citizen' },
  department: { type: String, default: '' },
  badgeNumber: { type: String, default: '' }, // Employee ID for Officers
  adminId: { type: String, default: '' },     // Admin ID for Administrators
  preferredLanguage: { type: String, default: 'en' },
  createdAt: { type: Date, default: Date.now }
});

const MongoUser = mongoose.model('User', UserSchema);

const User = {
  schema: UserSchema,
  model: MongoUser,

  async hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  },

  async comparePassword(plainPassword, passwordHash) {
    if (!passwordHash) return false;
    return await bcrypt.compare(plainPassword, passwordHash);
  },

  async find() {
    if (isConnected()) {
      try {
        return await MongoUser.find().lean();
      } catch (e) {
        console.error('MongoUser find error, using fallback:', e.message);
      }
    }
    return store.data.users || [];
  },

  async findOne(query) {
    if (isConnected()) {
      try {
        return await MongoUser.findOne(query).lean();
      } catch (e) {
        console.error('MongoUser findOne error, using fallback:', e.message);
      }
    }
    const users = store.data.users || [];
    return users.find(u => Object.entries(query).every(([k, v]) => {
      if (typeof v === 'string') {
        return (u[k] || '').toLowerCase() === v.toLowerCase();
      }
      return u[k] === v;
    })) || null;
  },

  async findById(id) {
    if (isConnected()) {
      try {
        return await MongoUser.findOne({ id }).lean();
      } catch (e) {
        console.error('MongoUser findById error, using fallback:', e.message);
      }
    }
    const users = store.data.users || [];
    return users.find(u => u.id === id) || null;
  },

  async findByEmailOrMobile(identifier) {
    const clean = (identifier || '').trim().toLowerCase();
    const cleanDigits = clean.replace(/\D/g, '');

    if (isConnected()) {
      try {
        const doc = await MongoUser.findOne({
          $or: [
            { email: clean },
            cleanDigits ? { mobile: cleanDigits } : { mobile: clean }
          ]
        }).lean();
        if (doc) return doc;
      } catch (e) {
        console.error('MongoUser findByEmailOrMobile error:', e.message);
      }
    }
    const users = store.data.users || [];
    return users.find(u =>
      (u.email && u.email.toLowerCase() === clean) ||
      (cleanDigits && u.mobile && u.mobile.replace(/\D/g, '') === cleanDigits) ||
      (u.mobile && u.mobile.toLowerCase() === clean)
    ) || null;
  },

  async findByBadgeOrEmail(identifier) {
    const clean = (identifier || '').trim().toLowerCase();
    if (isConnected()) {
      try {
        const doc = await MongoUser.findOne({
          $or: [
            { email: clean },
            { badgeNumber: { $regex: new RegExp(`^${clean}$`, 'i') } }
          ]
        }).lean();
        if (doc) return doc;
      } catch (e) {
        console.error('MongoUser findByBadgeOrEmail error:', e.message);
      }
    }
    const users = store.data.users || [];
    return users.find(u =>
      (u.email && u.email.toLowerCase() === clean) ||
      (u.badgeNumber && u.badgeNumber.toLowerCase() === clean)
    ) || null;
  },

  async findByAdminIdOrEmail(identifier) {
    const clean = (identifier || '').trim().toLowerCase();
    if (isConnected()) {
      try {
        const doc = await MongoUser.findOne({
          $or: [
            { email: clean },
            { adminId: { $regex: new RegExp(`^${clean}$`, 'i') } }
          ]
        }).lean();
        if (doc) return doc;
      } catch (e) {
        console.error('MongoUser findByAdminIdOrEmail error:', e.message);
      }
    }
    const users = store.data.users || [];
    return users.find(u =>
      (u.email && u.email.toLowerCase() === clean) ||
      (u.adminId && u.adminId.toLowerCase() === clean)
    ) || null;
  },

  async create(user) {
    if (!user.passwordHash && user.password) {
      user.passwordHash = await this.hashPassword(user.password);
      delete user.password;
    }
    if (isConnected()) {
      try {
        const created = await MongoUser.create(user);
        const obj = created.toObject();
        if (!store.data.users) store.data.users = [];
        store.data.users.push(obj);
        store.save();
        return obj;
      } catch (e) {
        console.error('MongoUser create error, using fallback:', e.message);
      }
    }
    if (!store.data.users) store.data.users = [];
    store.data.users.push(user);
    store.save();
    return user;
  },

  async deleteMany(filter = {}) {
    if (isConnected()) {
      try {
        await MongoUser.deleteMany(filter);
      } catch (e) {
        console.error('MongoUser deleteMany error:', e.message);
      }
    }
    store.data.users = [];
    store.save();
    return { acknowledged: true };
  },

  async insertMany(items) {
    if (isConnected()) {
      try {
        await MongoUser.insertMany(items);
      } catch (e) {
        console.error('MongoUser insertMany error:', e.message);
      }
    }
    store.data.users = [...items];
    store.save();
    return items;
  }
};

module.exports = User;
