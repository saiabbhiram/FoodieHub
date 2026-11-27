const { pool, withTransaction } = require('../config/db');
const { NotFoundError } = require('../utils/errors');

async function listReviews(req, res, next) {
  try {
    const { restaurantId, foodItemId } = req.query;
    const conditions = [];
    const params = [];

    if (restaurantId) {
      conditions.push('rv.restaurant_id = ?');
      params.push(Number(restaurantId));
    }
    if (foodItemId) {
      conditions.push('rv.food_item_id = ?');
      params.push(Number(foodItemId));
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT rv.id, rv.restaurant_id AS restaurantId, rv.food_item_id AS foodItemId,
              rv.rating, rv.comment, rv.created_at AS createdAt, u.full_name AS customerName
       FROM reviews rv
       JOIN users u ON rv.user_id = u.id
       ${whereClause}
       ORDER BY rv.created_at DESC`,
      params
    );

    res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    next(err);
  }
}

async function createReview(req, res, next) {
  try {
    const { restaurantId, foodItemId, orderId, rating, comment } = req.body;

    const [restaurants] = await pool.query('SELECT id FROM restaurants WHERE id = ?', [restaurantId]);
    if (restaurants.length === 0) {
      throw new NotFoundError('Restaurant not found');
    }

    const reviewId = await withTransaction(async (conn) => {
      const [result] = await conn.query(
        `INSERT INTO reviews (user_id, restaurant_id, food_item_id, order_id, rating, comment)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.user.id, restaurantId, foodItemId || null, orderId || null, rating, comment || null]
      );

      await conn.query(
        `UPDATE restaurants
         SET rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM reviews WHERE restaurant_id = ?), 4.50)
         WHERE id = ?`,
        [restaurantId, restaurantId]
      );

      if (foodItemId) {
        await conn.query(
          `UPDATE food_items
           SET rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM reviews WHERE food_item_id = ?), 4.50)
           WHERE id = ?`,
          [foodItemId, foodItemId]
        );
      }

      return result.insertId;
    });

    const [rows] = await pool.query(
      `SELECT rv.id, rv.restaurant_id AS restaurantId, rv.food_item_id AS foodItemId,
              rv.rating, rv.comment, rv.created_at AS createdAt, u.full_name AS customerName
       FROM reviews rv
       JOIN users u ON rv.user_id = u.id
       WHERE rv.id = ?`,
      [reviewId]
    );

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listReviews,
  createReview
};
