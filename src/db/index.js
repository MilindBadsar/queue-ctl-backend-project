const low = require("lowdb");
const FileSync = require("lowdb/adapters/FileSync");
const path = require("path");

const adapter = new FileSync(path.join(__dirname, "db.json"));
const db = low(adapter);

db.defaults({
  jobs: [],
  config: { "max-retries": 3, "backoff-base": 2 },
}).write();

module.exports = db;
