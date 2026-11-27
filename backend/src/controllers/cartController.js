const { pool, withTransaction } = require('../config/db');
const { NotFoundError, BadRequestError, ConflictError } = require('../utils/errors');
const { calculateOrderTotals } = require('../utils/pricing');

async function buildCartResponse(userId) {
  let [carts] = await pool.query('SELECT id FROM carts WHERE user_id = ? LIMIT 1', [userId]);
  if (carts.length === 0) {
    const [created] = await pool.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
    carts = [{ id: created.insertId }];
  }
  const cartId = carts[0].id;

  const [items] = await pool.query(
    `SELECT ci.id, ci.food_item_id AS foodItemId, ci.quantity,
            f.name, f.price, f.discount_price AS discountPrice,
            COALESCE(f.discount_price, f.price) AS unitPrice,
            f.restaurant_id AS restaurantId, r.name AS restaurantName,
            f.is_available AS isAvailable,
            (SELECT fi.image_url FROM food_images fi WHERE fi.food_item_id = f.id ORDER BY fi.is_primary DESC, fi.id ASC LIMIT 1) AS imageUrl
     FROM cart_items ci
     JOIN food_items f ON ci.food_item_id = f.id
     JOIN restaurants r ON f.restaurant_id = r.id
     WHERE ci.cart_id = ?
     ORDER BY ci.id ASC`,
    [cartId]
  );

  const summary = calculateOrderTotals(items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    cartId,
    restaurantId: items[0]?.restaurantId || null,
    restaurantName: items[0]?.restaurantName || null,
    itemCount,
    items,
    summary
  };
}

async function getCart(req, res, next) {
  try {
    const cart = await buildCartResponse(req.user.id);
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function addCartItem(req, res, next) {
  try {
    const { foodItemId, quantity = 1, replaceCart = false } = req.body;

    const [foods] = await pool.query(
      'SELECT id, restaurant_id, is_available FROM food_items WHERE id = ? LIMIT 1',
      [foodItemId]
    );
    if (foods.length === 0) {
      throw new NotFoundError('Food item not found');
    }
    if (!foods[0].is_available) {
      throw new BadRequestError('This food item is currently unavailable');
    }

    await withTransaction(async (conn) => {
      let [carts] = await conn.query('SELECT id FROM carts WHERE user_id = ? LIMIT 1', [req.user.id]);
      if (carts.length === 0) {
        const [created] = await conn.query('INSERT INTO carts (user_id) VALUES (?)', [req.user.id]);
        carts = [{ id: created.insertId }];
      }
      const cartId = carts[0].id;

      const [existingItems] = await conn.query(
        `SELECT ci.id, f.restaurant_id
         FROM cart_items ci
         JOIN food_items f ON ci.food_item_id = f.id
         WHERE ci.cart_id = ?`,
        [cartId]
      );

      if (existingItems.length > 0 && existingItems[0].restaurant_id !== foods[0].restaurant_id) {
        if (!replaceCart) {
          throw new ConflictError(
            'Your cart contains items from another restaurant. Clear your cart first to order from this restaurant.'
          );
        }
        await conn.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
      }

      const [existingItem] = await conn.query(
        'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND food_item_id = ?',
        [cartId, foodItemId]
      );

      if (existingItem.length > 0) {
        await conn.query('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', [
          quantity,
          existingItem[0].id
        ]);
      } else {
        await conn.query(
          'INSERT INTO cart_items (cart_id, food_item_id, quantity) VALUES (?, ?, ?)',
          [cartId, foodItemId, quantity]
        );
      }
    });

    const cart = await buildCartResponse(req.user.id);
    res.status(201).json({
      success: true,
      message: 'Item added to cart',
      data: cart
    });
  } catch (err) {
    next(err);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const [rows] = await pool.query(
      `SELECT ci.id
       FROM cart_items ci
       JOIN carts c ON ci.cart_id = c.id
       WHERE ci.id = ? AND c.user_id = ?`,
      [id, req.user.id]
    );

    if (rows.length === 0) {
      throw new NotFoundError('Cart item not found');
    }

    if (Number(quantity) <= 0) {
      await pool.query('DELETE FROM cart_items WHERE id = ?', [id]);
    } else {
      await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [Number(quantity), id]);
    }

    const cart = await buildCartResponse(req.user.id);
    res.json({
      success: true,
      message: 'Cart updated',
      data: cart
    });
  } catch (err) {
    next(err);
  }
}

async function removeCartItem(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query(
      `DELETE ci FROM cart_items ci
       JOIN carts c ON ci.cart_id = c.id
       WHERE ci.id = ? AND c.user_id = ?`,
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      throw new NotFoundError('Cart item not found');
    }

    const cart = await buildCartResponse(req.user.id);
    res.json({
      success: true,
      message: 'Item removed from cart',
      data: cart
    });
  } catch (err) {
    next(err);
  }
}

async function clearCart(req, res, next) {
  try {
    await pool.query(
      `DELETE ci FROM cart_items ci
       JOIN carts c ON ci.cart_id = c.id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    const cart = await buildCartResponse(req.user.id);
    res.json({
      success: true,
      message: 'Cart cleared',
      data: cart
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart
};
