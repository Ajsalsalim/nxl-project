const { query } = require('../config/db');
const logger = require('../config/logger');

const INTERVAL_MS = 60 * 60 * 1000; // run every hour

const autoCompleteOldOrders = async () => {
  try {
    const result = await query(
      `UPDATE orders
       SET status = 'Completed', updated_at = NOW()
       WHERE status NOT IN ('Completed', 'Cancelled')
         AND created_at < NOW() - INTERVAL '7 days'
       RETURNING id`
    );
    if (result.rowCount > 0) {
      logger.info(`Auto-completed ${result.rowCount} orders older than 7 days`);
    }
  } catch (err) {
    logger.error('Auto-complete job failed', { error: err.message });
  }
};

const startAutoCompleteJob = () => {
  // Run once on startup, then on interval
  autoCompleteOldOrders();
  setInterval(autoCompleteOldOrders, INTERVAL_MS);
  logger.info('Order auto-complete job started (1h interval)');
};

module.exports = { startAutoCompleteJob };
