const { pool } = require('../config/db');
const { NotFoundError } = require('../utils/errors');

async function getDashboardStats(_req, res, next) {
  try {
    const [[orderStats]] = await pool.query(
      `SELECT
         COUNT(*) AS totalOrders,
         COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS totalRevenue,
         SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingOrders,
         SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS deliveredOrders
       FROM orders`
    );

    const [[customerStats]] = await pool.query(
      `SELECT COUNT(*) AS totalCustomers
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE r.name = 'customer'`
    );

    const [[restaurantStats]] = await pool.query(
      'SELECT COUNT(*) AS totalRestaurants FROM restaurants WHERE is_active = 1'
    );

    const [[foodStats]] = await pool.query(
      'SELECT COUNT(*) AS totalFoodItems FROM food_items WHERE is_available = 1'
    );

    const [recentOrders] = await pool.query(
      `SELECT o.id, o.order_number AS orderNumber, u.full_name AS customerName,
              r.name AS restaurantName, o.status, o.total_amount AS totalAmount,
              o.created_at AS createdAt
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN restaurants r ON o.restaurant_id = r.id
       ORDER BY o.created_at DESC
       LIMIT 8`
    );

    const [revenueByDay] = await pool.query(
      `SELECT DATE(created_at) AS date,
              COUNT(*) AS orderCount,
              COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS revenue
       FROM orders
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );

    res.json({
      success: true,
      data: {
        totalOrders: orderStats.totalOrders || 0,
        totalRevenue: Number(orderStats.totalRevenue || 0),
        pendingOrders: orderStats.pendingOrders || 0,
        deliveredOrders: orderStats.deliveredOrders || 0,
        totalCustomers: customerStats.totalCustomers || 0,
        totalRestaurants: restaurantStats.totalRestaurants || 0,
        totalFoodItems: foodStats.totalFoodItems || 0,
        recentOrders,
        revenueByDay
      }
    });
  } catch (err) {
    next(err);
  }
}

async function listCustomers(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.is_active AS isActive,
              u.created_at AS createdAt,
              (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orderCount,
              (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o WHERE o.user_id = u.id AND o.status != 'Cancelled') AS totalSpent
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE r.name = 'customer'
       ORDER BY u.created_at DESC`
    );

    res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    next(err);
  }
}

async function toggleCustomerStatus(req, res, next) {
  try {
    const { id } = req.params;
    const [users] = await pool.query('SELECT id, is_active FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      throw new NotFoundError('Customer not found');
    }

    const nextActive = users[0].is_active ? 0 : 1;
    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [nextActive, id]);

    res.json({
      success: true,
      message: `Customer ${nextActive ? 'activated' : 'deactivated'} successfully`,
      data: { id: Number(id), isActive: Boolean(nextActive) }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardStats,
  listCustomers,
  toggleCustomerStatus
};
