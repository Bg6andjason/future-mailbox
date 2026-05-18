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
  const [result] = await pool.execute(
    `
      INSERT INTO letters (user_id, title, content, deliver_at)
      VALUES (?, ?, ?, ?)
    `,
    [userId, title, content, deliverAt],
  );

  return result.insertId;
}

async function findAllByUserId(userId) {
  const [rows] = await pool.execute(
    `
      SELECT ${LETTER_COLUMNS}
      FROM letters
      WHERE user_id = ? AND deleted_at IS NULL
      ORDER BY deliver_at ASC, id ASC
    `,
    [userId],
  );

  return rows;
}

async function markDueAsDeliveredByUserId(userId) {
  const [result] = await pool.execute(
    `
      UPDATE letters
      SET status = 'delivered'
      WHERE user_id = ?
        AND status = 'pending'
        AND deliver_at <= CURRENT_TIMESTAMP
        AND deleted_at IS NULL
    `,
    [userId],
  );

  return result.affectedRows;
}

async function markDueAsDelivered() {
  const [result] = await pool.execute(
    `
      UPDATE letters
      SET status = 'delivered'
      WHERE status = 'pending'
        AND deliver_at <= CURRENT_TIMESTAMP
        AND deleted_at IS NULL
    `,
  );

  return result.affectedRows;
}

async function findByIdAndUserId(id, userId) {
  const [rows] = await pool.execute(
    `
      SELECT ${LETTER_COLUMNS}
      FROM letters
      WHERE id = ? AND user_id = ? AND deleted_at IS NULL
      LIMIT 1
    `,
    [id, userId],
  );

  return rows[0] || null;
}

async function updateByIdAndUserId(id, userId, payload) {
  const fields = [];
  const values = [];

  if (payload.title !== undefined) {
    fields.push('title = ?');
    values.push(payload.title);
  }

  if (payload.content !== undefined) {
    fields.push('content = ?');
    values.push(payload.content);
  }

  if (payload.deliverAt !== undefined) {
    fields.push('deliver_at = ?');
    values.push(payload.deliverAt);
  }

  if (fields.length === 0) {
    return 0;
  }

  values.push(id, userId);

  const [result] = await pool.execute(
    `
      UPDATE letters
      SET ${fields.join(', ')}
      WHERE id = ? AND user_id = ? AND status = 'pending' AND deleted_at IS NULL
    `,
    values,
  );

  return result.affectedRows;
}

async function cancelByIdAndUserId(id, userId) {
  const [result] = await pool.execute(
    `
      UPDATE letters
      SET status = 'cancelled', deleted_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ? AND status = 'pending' AND deleted_at IS NULL
    `,
    [id, userId],
  );

  return result.affectedRows;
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
