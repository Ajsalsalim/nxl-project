const { query } = require('../../config/db');

const findAll = async ({ status, search, page = 1, limit = 10 }) => {
  const offset = (page - 1) * limit;
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`customer_name ILIKE $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  params.push(limit);
  params.push(offset);

  const dataResult = await query(
    `SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const countResult = await query(
    `SELECT COUNT(*) FROM orders ${where}`,
    params.slice(0, params.length - 2)
  );

  return {
    orders: dataResult.rows,
    total: parseInt(countResult.rows[0].count, 10),
  };
};

const findById = async (id) => {
  const result = await query('SELECT * FROM orders WHERE id = $1', [id]);
  return result.rows[0] || null;
};

const create = async ({ customer_name, amount, amount_usd, currency_rate }) => {
  const result = await query(
    `INSERT INTO orders (customer_name, amount, amount_usd, currency_rate, status)
     VALUES ($1, $2, $3, $4, 'Pending')
     RETURNING *`,
    [customer_name, amount, amount_usd, currency_rate]
  );
  return result.rows[0];
};

const updateStatus = async (id, status) => {
  const result = await query(
    `UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return result.rows[0] || null;
};

const getStatusCounts = async () => {
  const result = await query(
    `SELECT status, COUNT(*) as count FROM orders GROUP BY status`
  );
  const counts = { Pending: 0, Processing: 0, Completed: 0, Cancelled: 0, total: 0 };
  result.rows.forEach((row) => {
    counts[row.status] = parseInt(row.count, 10);
    counts.total += parseInt(row.count, 10);
  });
  return counts;
};

module.exports = { findAll, findById, create, updateStatus, getStatusCounts };
