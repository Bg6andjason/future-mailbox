const { Pool } = require('pg');

const databaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'future_mailbox',
  max: Number(process.env.DB_CONNECTION_LIMIT || 10),
};

const pool = new Pool(databaseConfig);

async function testConnection() {
  const client = await pool.connect();
  client.release();
}

module.exports = {
  pool,
  testConnection,
  databaseConfig,
};
