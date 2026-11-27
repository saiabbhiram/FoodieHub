const { pool, withTransaction } = require('../config/db');
const { NotFoundError, BadRequestError } = require('../utils/errors');
const { slugify } = require('../utils/pricing');

async function listFoods(req, res, next) {
  try {
    const {
      search,
      categoryId,
      restaurantId,
      minPrice,
      maxPrice,
      isVegetarian,
      featured,
      includeUnavailable
    } = req.query;

    const conditions = ['r.is_active = 1'];
    const params = [];

    if (includeUnavailable !== 'true') {
      conditions.push('f.is_available = 1');
    }
    if (search) {
      conditions.push('(f.name LIKE ? OR f.description LIKE ? OR r.name LIKE ? OR c.name LIKE ?)');
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }
    if (categoryId) {
      conditions.push('f.category_id = ?');
      params.push(Number(categoryId));
    }
    if (restaurantId) {
      conditions.push('f.restaurant_id = ?');
      params.push(Number(restaurantId));
    }
    if (minPrice !== undefined && minPrice !== '') {
      conditions.push('COALESCE(f.discount_price, f.price) >= ?');
      params.push(Number(minPrice));
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      conditions.push('COALESCE(f.discount_price, f.price) <= ?');
      params.push(Number(maxPrice));
    }
    if (isVegetarian === 'true') {
      conditions.push('f.is_vegetarian = 1');
    }
    if (featured === 'true') {
      conditions.push('f.is_featured = 1');
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT f.id, f.restaurant_id AS restaurantId, r.name AS restaurantName,
              f.category_id AS categoryId, c.name AS categoryName,
              f.name, f.slug, f.description, f.price, f.discount_price AS discountPrice,
              f.is_vegetarian AS isVegetarian, f.is_vegan AS isVegan, f.is_spicy AS isSpicy,
              f.is_available AS isAvailable, f.is_featured AS isFeatured,
              f.prep_time_mins AS prepTimeMins, f.rating,
              (SELECT fi.image_url FROM food_images fi WHERE fi.food_item_id = f.id ORDER BY fi.is_primary DESC, fi.id ASC LIMIT 1) AS imageUrl
       FROM food_items f
       JOIN restaurants r ON f.restaurant_id = r.id
       JOIN categories c ON f.category_id = c.id
       ${whereClause}
       ORDER BY f.is_featured DESC, f.rating DESC, f.name ASC`,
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

async function getFoodById(req, res, next) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT f.id, f.restaurant_id AS restaurantId, r.name AS restaurantName,
              f.category_id AS categoryId, c.name AS categoryName,
              f.name, f.slug, f.description, f.price, f.discount_price AS discountPrice,
              f.is_vegetarian AS isVegetarian, f.is_vegan AS isVegan, f.is_spicy AS isSpicy,
              f.is_available AS isAvailable, f.is_featured AS isFeatured,
              f.prep_time_mins AS prepTimeMins, f.rating
       FROM food_items f
       JOIN restaurants r ON f.restaurant_id = r.id
       JOIN categories c ON f.category_id = c.id
       WHERE f.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      throw new NotFoundError('Food item not found');
    }

    const [images] = await pool.query(
      'SELECT id, image_url AS imageUrl, alt_text AS altText, is_primary AS isPrimary FROM food_images WHERE food_item_id = ? ORDER BY is_primary DESC, display_order ASC',
      [id]
    );

    res.json({
      success: true,
      data: {
        ...rows[0],
        imageUrl: images[0]?.imageUrl || null,
        images
      }
    });
  } catch (err) {
    next(err);
  }
}

async function createFood(req, res, next) {
  try {
    const {
      restaurantId,
      categoryId,
      name,
      description,
      price,
      discountPrice,
      isVegetarian,
      isVegan,
      isSpicy,
      isAvailable,
      isFeatured,
      prepTimeMins,
      imageUrl
    } = req.body;

    const slug = `${slugify(name)}-${Date.now().toString().slice(-4)}`;

    const foodId = await withTransaction(async (conn) => {
      const [result] = await conn.query(
        `INSERT INTO food_items
         (restaurant_id, category_id, name, slug, description, price, discount_price,
          is_vegetarian, is_vegan, is_spicy, is_available, is_featured, prep_time_mins)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          restaurantId,
          categoryId,
          name,
          slug,
          description || null,
          price,
          discountPrice || null,
          isVegetarian ? 1 : 0,
          isVegan ? 1 : 0,
          isSpicy ? 1 : 0,
          isAvailable === undefined ? 1 : isAvailable ? 1 : 0,
          isFeatured ? 1 : 0,
          prepTimeMins || 20
        ]
      );

      if (imageUrl) {
        await conn.query(
          'INSERT INTO food_images (food_item_id, image_url, alt_text, is_primary) VALUES (?, ?, ?, 1)',
          [result.insertId, imageUrl, name]
        );
      }

      return result.insertId;
    });

    const [rows] = await pool.query(
      `SELECT f.id, f.restaurant_id AS restaurantId, f.category_id AS categoryId,
              f.name, f.slug, f.description, f.price, f.discount_price AS discountPrice,
              f.is_vegetarian AS isVegetarian, f.is_vegan AS isVegan, f.is_spicy AS isSpicy,
              f.is_available AS isAvailable, f.is_featured AS isFeatured,
              f.prep_time_mins AS prepTimeMins,
              (SELECT fi.image_url FROM food_images fi WHERE fi.food_item_id = f.id LIMIT 1) AS imageUrl
       FROM food_items f WHERE f.id = ?`,
      [foodId]
    );

    res.status(201).json({
      success: true,
      message: 'Food item created successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function updateFood(req, res, next) {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT id FROM food_items WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new NotFoundError('Food item not found');
    }

    const {
      restaurantId,
      categoryId,
      name,
      description,
      price,
      discountPrice,
      isVegetarian,
      isVegan,
      isSpicy,
      isAvailable,
      isFeatured,
      prepTimeMins,
      imageUrl
    } = req.body;

    await withTransaction(async (conn) => {
      await conn.query(
        `UPDATE food_items
         SET restaurant_id = ?, category_id = ?, name = ?, description = ?,
             price = ?, discount_price = ?, is_vegetarian = ?, is_vegan = ?,
             is_spicy = ?, is_available = ?, is_featured = ?, prep_time_mins = ?
         WHERE id = ?`,
        [
          restaurantId,
          categoryId,
          name,
          description || null,
          price,
          discountPrice || null,
          isVegetarian ? 1 : 0,
          isVegan ? 1 : 0,
          isSpicy ? 1 : 0,
          isAvailable === undefined ? 1 : isAvailable ? 1 : 0,
          isFeatured ? 1 : 0,
          prepTimeMins || 20,
          id
        ]
      );

      if (imageUrl) {
        const [imgs] = await conn.query('SELECT id FROM food_images WHERE food_item_id = ? AND is_primary = 1', [id]);
        if (imgs.length > 0) {
          await conn.query('UPDATE food_images SET image_url = ?, alt_text = ? WHERE id = ?', [imageUrl, name, imgs[0].id]);
        } else {
          await conn.query('INSERT INTO food_images (food_item_id, image_url, alt_text, is_primary) VALUES (?, ?, ?, 1)', [id, imageUrl, name]);
        }
      }
    });

    const [rows] = await pool.query(
      `SELECT f.id, f.restaurant_id AS restaurantId, f.category_id AS categoryId,
              f.name, f.slug, f.description, f.price, f.discount_price AS discountPrice,
              f.is_vegetarian AS isVegetarian, f.is_vegan AS isVegan, f.is_spicy AS isSpicy,
              f.is_available AS isAvailable, f.is_featured AS isFeatured,
              f.prep_time_mins AS prepTimeMins,
              (SELECT fi.image_url FROM food_images fi WHERE fi.food_item_id = f.id LIMIT 1) AS imageUrl
       FROM food_items f WHERE f.id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Food item updated successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function deleteFood(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('UPDATE food_items SET is_available = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundError('Food item not found');
    }

    res.json({
      success: true,
      message: 'Food item disabled successfully'
    });
  } catch (err) {
    next(err);
  }
}

async function uploadFoodImage(req, res, next) {
  try {
    if (!req.file) {
      throw new BadRequestError('Please attach an image file');
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: { imageUrl }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
  uploadFoodImage
};
