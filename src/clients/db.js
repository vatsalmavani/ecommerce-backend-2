const config = require("../utils/config");
const mysql = require("mysql2/promise");
const logger = require("../utils/logger");

let pool;

async function initDbPool() {
  if (!pool) {
    pool = mysql.createPool(config.db);

    try {
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();

      logger.info("DB connected");
    } catch (err) {
      logger.error("DB connection failed\n", err);
      throw err;
    }
  }
  return pool;
}

async function getDbPool() {
  if (!pool) await initDbPool();
  return pool;
}

module.exports = { initDbPool, getDbPool };
