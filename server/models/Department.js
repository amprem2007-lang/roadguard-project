const mongoose = require('mongoose');
const db = require('../config/db');
const store = require('./store');

const isConnected = () => mongoose.connection.readyState === 1 || db.isMongoConnected;

const DepartmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  description: { type: String, default: '' },
  activeOfficers: { type: Number, default: 12 },
  defaultSlaHours: { type: Number, default: 24 }
});

const MongoDepartment = mongoose.model('Department', DepartmentSchema);

const Department = {
  schema: DepartmentSchema,
  model: MongoDepartment,

  async find(filter = {}) {
    if (isConnected()) {
      try {
        return await MongoDepartment.find(filter).lean();
      } catch (e) {
        console.error('MongoDepartment find error:', e.message);
      }
    }
    return store.data.departments || [];
  },

  async findOne(query) {
    if (isConnected()) {
      try {
        return await MongoDepartment.findOne(query).lean();
      } catch (e) {
        console.error('MongoDepartment findOne error:', e.message);
      }
    }
    const list = store.data.departments || [];
    return list.find(d => Object.entries(query).every(([k, v]) => d[k] === v)) || null;
  },

  async deleteMany(filter = {}) {
    if (isConnected()) {
      try {
        await MongoDepartment.deleteMany(filter);
      } catch (e) {
        console.error('MongoDepartment deleteMany error:', e.message);
      }
    }
    store.data.departments = [];
    store.save();
    return { acknowledged: true };
  },

  async insertMany(items) {
    if (isConnected()) {
      try {
        await MongoDepartment.insertMany(items);
      } catch (e) {
        console.error('MongoDepartment insertMany error:', e.message);
      }
    }
    store.data.departments = [...items];
    store.save();
    return items;
  }
};

module.exports = Department;
