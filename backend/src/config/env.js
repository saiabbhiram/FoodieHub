require('dotenv').config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    name: process.env.DB_NAME || 'foodiehub',
    user: process.env.DB_USER || 'foodiehub_user',
    password: process.env.DB_PASSWORD || 'foodiehub_pass'
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-only-foodiehub-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  pricing: {
    taxRate: parseFloat(process.env.TAX_RATE || '0.08'),
    deliveryFee: parseFloat(process.env.DELIVERY_FEE || '3.99'),
    freeDeliveryThreshold: parseFloat(process.env.FREE_DELIVERY_THRESHOLD || '35.00')
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || String(15 * 60 * 1000), 10),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '300', 10)
  }
};

module.exports = env;
