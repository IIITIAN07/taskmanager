require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('./database');

const migrate = async () => {
  const sql = fs.readFileSync(path.join(__dirname, '../../migrations/init.sql'), 'utf8');
  try {
    await pool.query(sql);
    console.log('Migration completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
};

migrate();
