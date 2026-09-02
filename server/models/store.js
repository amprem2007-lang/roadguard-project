const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join(__dirname, '../seed/data_fallback.json');

class Store {
  constructor() {
    this.data = {
      complaints: [],
      users: [],
      departments: [],
      repairVerifications: []
    };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        this.data = JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading fallback store:', e.message);
    }
  }

  save() {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error('Error saving fallback store:', e.message);
    }
  }
}

const storeInstance = new Store();
module.exports = storeInstance;
