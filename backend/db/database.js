const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const defaultDbPath = path.resolve(__dirname, 'evote.sqlite');
const configuredPath = process.env.DB_PATH
  ? path.resolve(__dirname, '..', process.env.DB_PATH)
  : defaultDbPath;

fs.mkdirSync(path.dirname(configuredPath), { recursive: true });

const db = new DatabaseSync(configuredPath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function initSchema() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
}

/**
 * Executes a callback inside an atomic SQLite IMMEDIATE transaction.
 * Automatically rolls back if any statement throws.
 */
function runInTransaction(fn) {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn(db);
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // Ignore rollback failure if transaction already closed
    }
    throw err;
  }
}

module.exports = {
  db,
  initSchema,
  runInTransaction,
  dbPath: configuredPath,
};
