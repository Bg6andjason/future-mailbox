const { pool } = require('../config/database');

const PUBLIC_USER_COLUMNS = 'id, name, email, created_at, updated_at';

async function create({ name, email, passwordHash }) {
  const result = await pool.query(
    `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id
    `,
    [name, email, passwordHash],
  );

  return result.rows[0].id;
}

async function findById(id) {
  const result = await pool.query(
    `
      SELECT ${PUBLIC_USER_COLUMNS}
      FROM users
      WHERE id = $1 AND deleted_at IS NULL
      LIMIT 1
    `,
    [id],
  );

  return result.rows[0] || null;
}

async function findByEmail(email) {
  const result = await pool.query(
    `
      SELECT id, email
      FROM users
      WHERE email = $1 AND deleted_at IS NULL
      LIMIT 1
    `,
    [email],
  );

  return result.rows[0] || null;
}

async function findAuthByEmail(email) {
  const result = await pool.query(
    `
      SELECT id, name, email, password_hash, created_at, updated_at
      FROM users
      WHERE email = $1 AND deleted_at IS NULL
      LIMIT 1
    `,
    [email],
  );

  return result.rows[0] || null;
}

module.exports = {
  create,
  findById,
  findByEmail,
  findAuthByEmail,
};
