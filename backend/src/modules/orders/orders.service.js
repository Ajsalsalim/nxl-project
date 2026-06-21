const ordersRepo = require('./orders.repository');
const { getUsdRate } = require('../../external/currency');
const logger = require('../../config/logger');

const VALID_STATUSES = ['Pending', 'Processing', 'Completed', 'Cancelled'];

const listOrders = async (filters) => {
  return ordersRepo.findAll(filters);
};

const getOrder = async (id) => {
  const order = await ordersRepo.findById(id);
  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }
  return order;
};

const createOrder = async ({ customer_name, amount }) => {
  let amount_usd = null;
  let currency_rate = null;

  try {
    currency_rate = await getUsdRate();
    amount_usd = parseFloat((amount / currency_rate).toFixed(2));
  } catch (err) {
    logger.warn('Currency conversion failed, storing null values', { error: err.message });
  }

  return ordersRepo.create({ customer_name, amount, amount_usd, currency_rate });
};

const updateOrderStatus = async (id, status) => {
  if (!VALID_STATUSES.includes(status)) {
    const err = new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  const order = await ordersRepo.updateStatus(id, status);
  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }
  return order;
};

const getDashboardStats = async () => {
  return ordersRepo.getStatusCounts();
};

module.exports = { listOrders, getOrder, createOrder, updateOrderStatus, getDashboardStats };
