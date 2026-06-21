const { z } = require('zod');
const ordersService = require('./orders.service');
const { getIO } = require('../../websocket/io');

const createOrderSchema = z.object({
  customer_name: z.string().min(1, 'Customer name is required').max(255),
  amount: z.number().positive('Amount must be positive'),
});

const updateStatusSchema = z.object({
  status: z.enum(['Pending', 'Processing', 'Completed', 'Cancelled']),
});

const listOrders = async (req, res) => {
  const { status, search, page = 1, limit = 10 } = req.query;
  const result = await ordersService.listOrders({
    status,
    search,
    page: parseInt(page, 10),
    limit: Math.min(parseInt(limit, 10), 100),
  });

  res.json({
    success: true,
    data: result.orders,
    meta: {
      total: result.total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    },
    message: 'Orders retrieved successfully',
  });
};

const getOrder = async (req, res) => {
  const order = await ordersService.getOrder(parseInt(req.params.id, 10));
  res.json({ success: true, data: order, message: 'Order retrieved successfully' });
};

const createOrder = async (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  const order = await ordersService.createOrder(parsed.data);
  res.status(201).json({ success: true, data: order, message: 'Order created successfully' });
};

const updateOrderStatus = async (req, res) => {
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  const order = await ordersService.updateOrderStatus(
    parseInt(req.params.id, 10),
    parsed.data.status
  );

  // Broadcast WebSocket event
  const io = getIO();
  io.of('/orders').emit('order:status_updated', {
    orderId: order.id,
    newStatus: order.status,
    updatedAt: order.updated_at,
  });

  res.json({ success: true, data: order, message: 'Order status updated successfully' });
};

const getDashboardStats = async (req, res) => {
  const stats = await ordersService.getDashboardStats();
  res.json({ success: true, data: stats, message: 'Stats retrieved successfully' });
};

module.exports = { listOrders, getOrder, createOrder, updateOrderStatus, getDashboardStats };
