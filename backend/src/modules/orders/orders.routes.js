const express = require('express');
const asyncHandler = require('../../middleware/asyncHandler');
const { authenticateToken } = require('../../middleware/auth');
const {
  listOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  getDashboardStats,
} = require('./orders.controller');

const router = express.Router();

// All order routes require authentication
router.use(authenticateToken);

/**
 * @swagger
 * /api/orders/stats:
 *   get:
 *     tags: [Orders]
 *     summary: Get dashboard stats (counts by status)
 *     responses:
 *       200:
 *         description: Stats retrieved
 */
router.get('/stats', asyncHandler(getDashboardStats));

/**
 * @swagger
 * /api/orders:
 *   get:
 *     tags: [Orders]
 *     summary: List orders with optional filters and pagination
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, Processing, Completed, Cancelled]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Orders list
 */
router.get('/', asyncHandler(listOrders));

/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create a new order
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customer_name, amount]
 *             properties:
 *               customer_name:
 *                 type: string
 *               amount:
 *                 type: number
 *     responses:
 *       201:
 *         description: Order created
 */
router.post('/', asyncHandler(createOrder));

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order details
 *       404:
 *         description: Order not found
 */
router.get('/:id', asyncHandler(getOrder));

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     tags: [Orders]
 *     summary: Update order status
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Pending, Processing, Completed, Cancelled]
 *     responses:
 *       200:
 *         description: Status updated, WebSocket event emitted
 */
router.patch('/:id/status', asyncHandler(updateOrderStatus));

module.exports = router;
