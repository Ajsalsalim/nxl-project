/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
exports.shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.up = (pgm) => {
  pgm.createTable('users', {
    id: 'id',
    email: { type: 'varchar(255)', notNull: true, unique: true },
    password_hash: { type: 'varchar(255)', notNull: true },
    name: { type: 'varchar(255)', notNull: true },
    created_at: { type: 'timestamp', default: pgm.func('NOW()') },
  });

  pgm.createTable('orders', {
    id: 'id',
    customer_name: { type: 'varchar(255)', notNull: true },
    amount: { type: 'decimal(10,2)', notNull: true },
    amount_usd: { type: 'decimal(10,2)' },
    currency_rate: { type: 'decimal(10,4)' },
    status: { type: 'varchar(50)', default: "'Pending'" },
    created_at: { type: 'timestamp', default: pgm.func('NOW()') },
    updated_at: { type: 'timestamp', default: pgm.func('NOW()') },
  });

  pgm.createIndex('orders', 'status', { name: 'idx_orders_status' });
  pgm.createIndex('orders', 'created_at', {
    name: 'idx_orders_created_at',
    order: 'DESC',
  });
  pgm.createIndex('orders', 'customer_name', { name: 'idx_orders_customer_name' });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.down = (pgm) => {
  pgm.dropTable('orders');
  pgm.dropTable('users');
};
