const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = new Database(process.env.DB_FILE || path.join(__dirname,'data','gearguard.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'technician' CHECK(role IN ('manager','technician')), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS teams (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, description TEXT DEFAULT '', manager_id INTEGER, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(manager_id) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE IF NOT EXISTS team_members (team_id INTEGER NOT NULL, user_id INTEGER NOT NULL, PRIMARY KEY(team_id,user_id), FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS equipment (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, asset_tag TEXT NOT NULL UNIQUE, category TEXT DEFAULT '', location TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'operational' CHECK(status IN ('operational','maintenance','out_of_service')), team_id INTEGER, notes TEXT DEFAULT '', created_by INTEGER, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL, FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE IF NOT EXISTS maintenance_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT DEFAULT '', priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low','medium','high','critical')), status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','in_progress','completed','cancelled')), equipment_id INTEGER, team_id INTEGER, assigned_to INTEGER, due_date TEXT, created_by INTEGER, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(equipment_id) REFERENCES equipment(id) ON DELETE SET NULL, FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL, FOREIGN KEY(assigned_to) REFERENCES users(id) ON DELETE SET NULL, FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL);
CREATE INDEX IF NOT EXISTS idx_requests_status ON maintenance_requests(status); CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);`);
const count = db.prepare('SELECT COUNT(*) c FROM users').get().c;
if (!count) {
  const hash = bcrypt.hashSync('Admin@12345', 12);
  const info = db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)').run('System Manager','admin@gearguard.local',hash,'manager');
  const team = db.prepare('INSERT INTO teams(name,description,manager_id) VALUES(?,?,?)').run('Facilities','General maintenance operations',info.lastInsertRowid);
  const techHash = bcrypt.hashSync('Tech@12345',12);
  const tech = db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)').run('Demo Technician','tech@gearguard.local',techHash,'technician');
  db.prepare('INSERT INTO team_members(team_id,user_id) VALUES(?,?)').run(team.lastInsertRowid,tech.lastInsertRowid);
  db.prepare('INSERT INTO equipment(name,asset_tag,category,location,status,team_id,created_by) VALUES(?,?,?,?,?,?,?)').run('Hydraulic Press','GG-HP-001','Production','Plant A','operational',team.lastInsertRowid,info.lastInsertRowid);
  db.prepare('INSERT INTO equipment(name,asset_tag,category,location,status,team_id,created_by) VALUES(?,?,?,?,?,?,?)').run('Air Compressor','GG-AC-002','Utilities','Plant B','maintenance',team.lastInsertRowid,info.lastInsertRowid);
  db.prepare('INSERT INTO maintenance_requests(title,description,priority,status,equipment_id,team_id,assigned_to,created_by) VALUES(?,?,?,?,?,?,?,?)').run('Pressure fluctuation','Inspect valve assembly and pressure sensor','high','in_progress',1,team.lastInsertRowid,tech.lastInsertRowid,info.lastInsertRowid);
  db.prepare('INSERT INTO maintenance_requests(title,description,priority,status,equipment_id,team_id,created_by) VALUES(?,?,?,?,?,?,?)').run('Routine inspection','Quarterly inspection required','medium','pending',2,team.lastInsertRowid,info.lastInsertRowid);
}
module.exports = db;
