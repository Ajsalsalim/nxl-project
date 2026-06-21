require('dotenv').config();
const bcrypt = require('bcrypt');
const { query } = require('./db');

const SALT_ROUNDS = 10;

const statuses = ['Pending', 'Processing', 'Completed', 'Cancelled'];
const customers = [
  'Alice Johnson', 'Bob Smith', 'Carol White', 'David Brown', 'Eva Martinez',
  'Frank Wilson', 'Grace Lee', 'Henry Davis', 'Iris Taylor', 'Jack Anderson',
];

async function seed() {
  // eslint-disable-next-line no-console
  console.log('Seeding database...');

  // Create admin user
  const passwordHash = await bcrypt.hash('admin123', SALT_ROUNDS);
  await query(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING`,
    ['admin@example.com', passwordHash, 'Admin User']
  );

  // Create 10 sample orders
  for (let i = 0; i < 10; i++) {
    const amount = parseFloat((Math.random() * 9000 + 1000).toFixed(2));
    const rate = 83.12;
    const amountUsd = parseFloat((amount / rate).toFixed(2));
    const status = statuses[i % statuses.length];
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(Date.now() - daysAgo * 86400000);

    await query(
      `INSERT INTO orders (customer_name, amount, amount_usd, currency_rate, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $6)
       ON CONFLICT DO NOTHING`,
      [customers[i], amount, amountUsd, rate, status, createdAt]
    );
  }

  // eslint-disable-next-line no-console
  console.log('Seeding complete. Admin: admin@example.com / admin123');
  process.exit(0);
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seed failed:', err);
  process.exit(1);
});
