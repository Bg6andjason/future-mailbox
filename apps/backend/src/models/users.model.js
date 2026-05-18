const { pool } = require('../config/database');

const PUBLIC_USER_COLUMNS = 'id, name, email, created_at, updated_at';

async function create({ name, email, passwordHash }) {
  const [result] = await pool.execute(
    `
      INSERT INTO users (name, email, password_hash)
      VALUES (?, ?, ?)
    `,
    [name, email, passwordHash],
  );

  return result.insertId;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `
      SELECT ${PUBLIC_USER_COLUMNS}
      FROM users
      WHERE id = ? AND deleted_at IS NULL
      LIMIT 1
    `,
    [id],
  );

  return rows[0] || null;
}

async function findByEmail(email) {
  const [rows] = await pool.execute(
    `
      SELECT id, email
      FROM users
      WHERE email = ? AND deleted_at IS NULL
      LIMIT 1
    `,
    [email],
  );

  return rows[0] || null;
}

async function findAuthByEmail(email) {
  const [rows] = await pool.execute(
    `
      SELECT id, name, email, password_hash, created_at, updated_at
      FROM users
      WHERE email = ? AND deleted_at IS NULL
      LIMIT 1
    `,
    [email],
  );

  return rows[0] || null;
}

module.exports = {
  create,
  findById,
  findByEmail,
  findAuthByEmail,
};
