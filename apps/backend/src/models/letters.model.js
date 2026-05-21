const { pool } = require('../config/database');

const LETTER_COLUMNS = `
  id,
  user_id,
  title,
  content,
  deliver_at,
  status,
  created_at,
  updated_at
`;

async function create({ userId, title, content, deliverAt }) {
  const result = await pool.query(
    `
      INSERT INTO letters (user_id, title, content, deliver_at)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `,
    [userId, title, content, deliverAt],
  );

  return result.rows[0].id;
}

async function findAllByUserId(userId) {
  const result = await pool.query(
    `
      SELECT ${LETTER_COLUMNS}
      FROM letters
      WHERE user_id = $1 AND deleted_at IS NULL
      ORDER BY deliver_at ASC, id ASC
    `,
    [userId],
  );

  return result.rows;
}

async function markDueAsDeliveredByUserId(userId) {
  const result = await pool.query(
    `
      UPDATE letters
      SET status = 'delivered'
      WHERE user_id = $1
        AND status = 'pending'
        AND deliver_at <= CURRENT_TIMESTAMP
        AND deleted_at IS NULL
    `,
    [userId],
  );

  return result.rowCount;
}

async function markDueAsDelivered() {
  const result = await pool.query(
    `
      UPDATE letters
      SET status = 'delivered'
      WHERE status = 'pending'
        AND deliver_at <= CURRENT_TIMESTAMP
        AND deleted_at IS NULL
    `,
  );

  return result.rowCount;
}

async function findByIdAndUserId(id, userId) {
  const result = await pool.query(
    `
      SELECT ${LETTER_COLUMNS}
      FROM letters
      WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
      LIMIT 1
    `,
    [id, userId],
  );

  return result.rows[0] || null;
}

async function updateByIdAndUserId(id, userId, payload) {
  const fields = [];
  const values = [];

  if (payload.title !== undefined) {
    values.push(payload.title);
    fields.push(`title = $${values.length}`);
  }

  if (payload.content !== undefined) {
    values.push(payload.content);
    fields.push(`content = $${values.length}`);
  }

  if (payload.deliverAt !== undefined) {
    values.push(payload.deliverAt);
    fields.push(`deliver_at = $${values.length}`);
  }

  if (fields.length === 0) {
    return 0;
  }

  values.push(id, userId);

  const result = await pool.query(
    `
      UPDATE letters
      SET ${fields.join(', ')}
      WHERE id = $${values.length - 1}
        AND user_id = $${values.length}
        AND status = 'pending'
        AND deleted_at IS NULL
    `,
    values,
  );

  return result.rowCount;
}

async function cancelByIdAndUserId(id, userId) {
  const result = await pool.query(
    `
      UPDATE letters
      SET status = 'cancelled', deleted_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND user_id = $2 AND status = 'pending' AND deleted_at IS NULL
    `,
    [id, userId],
  );

  return result.rowCount;
}

module.exports = {
  create,
  findAllByUserId,
  markDueAsDelivered,
  markDueAsDeliveredByUserId,
  findByIdAndUserId,
  updateByIdAndUserId,
  cancelByIdAndUserId,
};
