const { pool } = require('../config/db');
const { NotFoundError } = require('../utils/errors');
const { slugify } = require('../utils/pricing');

async function listRestaurants(req, res, next) {
  try {
    const { search, cuisine, city, includeInactive } = req.query;
    const conditions = [];
    const params = [];

    if (includeInactive !== 'true') {
      conditions.push('r.is_active = 1');
    }
    if (search) {
      conditions.push('(r.name LIKE ? OR r.cuisine_type LIKE ? OR r.description LIKE ?)');
      const term = `%${search}%`;
      params.push(term, term, term);
    }
    if (cuisine) {
      conditions.push('r.cuisine_type = ?');
      params.push(cuisine);
    }
    if (city) {
      conditions.push('r.city = ?');
      params.push(city);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT r.id, r.name, r.slug, r.description, r.cuisine_type AS cuisineType,
              r.phone, r.email, r.address, r.city, r.image_url AS imageUrl,
              r.rating, r.delivery_time_mins AS deliveryTimeMins,
              r.min_order_amount AS minOrderAmount, r.is_active AS isActive,
              (SELECT COUNT(*) FROM food_items f WHERE f.restaurant_id = r.id AND f.is_available = 1) AS itemCount
       FROM restaurants r
       ${whereClause}
       ORDER BY r.rating DESC, r.name ASC`,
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

async function getRestaurantById(req, res, next) {
  try {
    const { id } = req.params;
    const [restaurants] = await pool.query(
      `SELECT id, name, slug, description, cuisine_type AS cuisineType, phone, email,
              address, city, image_url AS imageUrl, rating,
              delivery_time_mins AS deliveryTimeMins, min_order_amount AS minOrderAmount,
              is_active AS isActive
       FROM restaurants
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (restaurants.length === 0) {
      throw new NotFoundError('Restaurant not found');
    }

    const [menu] = await pool.query(
      `SELECT f.id, f.restaurant_id AS restaurantId, f.category_id AS categoryId,
              c.name AS categoryName, f.name, f.slug, f.description, f.price,
              f.discount_price AS discountPrice, f.is_vegetarian AS isVegetarian,
              f.is_vegan AS isVegan, f.is_spicy AS isSpicy, f.is_available AS isAvailable,
              f.is_featured AS isFeatured, f.prep_time_mins AS prepTimeMins, f.rating,
              (SELECT fi.image_url FROM food_images fi WHERE fi.food_item_id = f.id ORDER BY fi.is_primary DESC, fi.id ASC LIMIT 1) AS imageUrl
       FROM food_items f
       JOIN categories c ON f.category_id = c.id
       WHERE f.restaurant_id = ?
       ORDER BY c.name ASC, f.name ASC`,
      [id]
    );

    const [reviews] = await pool.query(
      `SELECT rv.id, rv.rating, rv.comment, rv.created_at AS createdAt, u.full_name AS customerName
       FROM reviews rv
       JOIN users u ON rv.user_id = u.id
       WHERE rv.restaurant_id = ?
       ORDER BY rv.created_at DESC
       LIMIT 20`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...restaurants[0],
        menu,
        reviews
      }
    });
  } catch (err) {
    next(err);
  }
}

async function createRestaurant(req, res, next) {
  try {
    const {
      name,
      description,
      cuisineType,
      phone,
      email,
      address,
      city,
      imageUrl,
      deliveryTimeMins,
      minOrderAmount,
      isActive
    } = req.body;

    const baseSlug = slugify(name);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const [result] = await pool.query(
      `INSERT INTO restaurants
       (name, slug, description, cuisine_type, phone, email, address, city, image_url, delivery_time_mins, min_order_amount, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        slug,
        description || null,
        cuisineType,
        phone || null,
        email || null,
        address,
        city,
        imageUrl || null,
        deliveryTimeMins || 30,
        minOrderAmount || 0,
        isActive === undefined ? 1 : isActive ? 1 : 0
      ]
    );

    const [rows] = await pool.query(
      `SELECT id, name, slug, description, cuisine_type AS cuisineType, phone, email,
              address, city, image_url AS imageUrl, rating,
              delivery_time_mins AS deliveryTimeMins, min_order_amount AS minOrderAmount,
              is_active AS isActive
       FROM restaurants WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Restaurant created successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function updateRestaurant(req, res, next) {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT id FROM restaurants WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new NotFoundError('Restaurant not found');
    }

    const {
      name,
      description,
      cuisineType,
      phone,
      email,
      address,
      city,
      imageUrl,
      deliveryTimeMins,
      minOrderAmount,
      isActive
    } = req.body;

    await pool.query(
      `UPDATE restaurants
       SET name = ?, description = ?, cuisine_type = ?, phone = ?, email = ?,
           address = ?, city = ?, image_url = ?, delivery_time_mins = ?,
           min_order_amount = ?, is_active = ?
       WHERE id = ?`,
      [
        name,
        description || null,
        cuisineType,
        phone || null,
        email || null,
        address,
        city,
        imageUrl || null,
        deliveryTimeMins || 30,
        minOrderAmount || 0,
        isActive === undefined ? 1 : isActive ? 1 : 0,
        id
      ]
    );

    const [rows] = await pool.query(
      `SELECT id, name, slug, description, cuisine_type AS cuisineType, phone, email,
              address, city, image_url AS imageUrl, rating,
              delivery_time_mins AS deliveryTimeMins, min_order_amount AS minOrderAmount,
              is_active AS isActive
       FROM restaurants WHERE id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Restaurant updated successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function deleteRestaurant(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('UPDATE restaurants SET is_active = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundError('Restaurant not found');
    }

    res.json({
      success: true,
      message: 'Restaurant deactivated successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant
};
