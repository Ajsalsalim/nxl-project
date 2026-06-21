const { Server } = require('socket.io');
const logger = require('../config/logger');

let ioInstance = null;

const initIO = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  const ordersNs = ioInstance.of('/orders');

  ordersNs.on('connection', (socket) => {
    logger.info('WebSocket client connected', { id: socket.id });

    socket.on('disconnect', () => {
      logger.info('WebSocket client disconnected', { id: socket.id });
    });
  });

  return ioInstance;
};

const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket.IO not initialized');
  }
  return ioInstance;
};

module.exports = { initIO, getIO };
