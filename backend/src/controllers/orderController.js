const { pool, withTransaction } = require('../config/db');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/errors');
const { calculateOrderTotals, roundCurrency } = require('../utils/pricing');

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `FH-${timestamp}-${rand}`;
}

async function createOrder(req, res, next) {
  try {
    const { addressId, deliveryAddress, paymentMethod = 'Cash on Delivery', notes } = req.body;

    const order = await withTransaction(async (conn) => {
      let resolvedAddress = deliveryAddress;
      let resolvedAddressId = null;

      if (addressId) {
        const [addresses] = await conn.query(
          `SELECT id, street_address, apartment, city, state, postal_code, country
           FROM addresses
           WHERE id = ? AND user_id = ?
           LIMIT 1`,
          [addressId, req.user.id]
        );
        if (addresses.length === 0) {
          throw new NotFoundError('Selected delivery address not found');
        }
        const addr = addresses[0];
        resolvedAddressId = addr.id;
        resolvedAddress = [
          addr.street_address,
          addr.apartment,
          `${addr.city}, ${addr.state} ${addr.postal_code}`,
          addr.country
        ]
          .filter(Boolean)
          .join(', ');
      }

      if (!resolvedAddress || resolvedAddress.trim().length < 5) {
        throw new BadRequestError('A valid delivery address is required');
      }

      const [carts] = await conn.query('SELECT id FROM carts WHERE user_id = ? LIMIT 1', [req.user.id]);
      if (carts.length === 0) {
        throw new BadRequestError('Your cart is empty');
      }
      const cartId = carts[0].id;

      const [cartItems] = await conn.query(
        `SELECT ci.food_item_id AS foodItemId, ci.quantity,
                f.name, f.restaurant_id AS restaurantId, f.is_available AS isAvailable,
                COALESCE(f.discount_price, f.price) AS unitPrice,
                r.delivery_time_mins AS deliveryTimeMins
         FROM cart_items ci
         JOIN food_items f ON ci.food_item_id = f.id
         JOIN restaurants r ON f.restaurant_id = r.id
         WHERE ci.cart_id = ?`,
        [cartId]
      );

      if (cartItems.length === 0) {
        throw new BadRequestError('Your cart is empty');
      }

      const unavailable = cartItems.find((item) => !item.isAvailable);
      if (unavailable) {
        throw new BadRequestError(`${unavailable.name} is no longer available`);
      }

      const restaurantId = cartItems[0].restaurantId;
      const totals = calculateOrderTotals(cartItems);
      const orderNumber = generateOrderNumber();
      const deliveryMins = cartItems[0].deliveryTimeMins || 35;
      const estimatedDeliveryAt = new Date(Date.now() + deliveryMins * 60 * 1000);

      const [orderResult] = await conn.query(
        `INSERT INTO orders
         (order_number, user_id, restaurant_id, address_id, delivery_address_snapshot,
          status, subtotal, tax_amount, delivery_fee, total_amount, notes, estimated_delivery_at)
         VALUES (?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?)`,
        [
          orderNumber,
          req.user.id,
          restaurantId,
          resolvedAddressId,
          resolvedAddress.trim(),
          totals.subtotal,
          totals.taxAmount,
          totals.deliveryFee,
          totals.totalAmount,
          notes || null,
          estimatedDeliveryAt
        ]
      );

      const orderId = orderResult.insertId;

      for (const item of cartItems) {
        const lineTotal = roundCurrency(Number(item.unitPrice) * Number(item.quantity));
        await conn.query(
          `INSERT INTO order_items
           (order_id, food_item_id, food_name_snapshot, unit_price, quantity, line_total)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [orderId, item.foodItemId, item.name, item.unitPrice, item.quantity, lineTotal]
        );
      }

      await conn.query(
        `INSERT INTO payments (order_id, payment_method, payment_status, amount, transaction_reference)
         VALUES (?, ?, 'Pending', ?, ?)`,
        [orderId, paymentMethod, totals.totalAmount, `COD-${orderNumber}`]
      );

      await conn.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);

      return { id: orderId, orderNumber };
    });

    const [createdRows] = await pool.query(
      `SELECT o.id, o.order_number AS orderNumber, o.status, o.subtotal, o.tax_amount AS taxAmount,
              o.delivery_fee AS deliveryFee, o.total_amount AS totalAmount,
              o.delivery_address_snapshot AS deliveryAddress, o.notes,
              o.estimated_delivery_at AS estimatedDeliveryAt, o.created_at AS createdAt,
              r.name AS restaurantName, p.payment_method AS paymentMethod, p.payment_status AS paymentStatus
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.id = ?`,
      [order.id]
    );

    const [orderItems] = await pool.query(
      `SELECT id, food_item_id AS foodItemId, food_name_snapshot AS name,
              unit_price AS unitPrice, quantity, line_total AS lineTotal
       FROM order_items WHERE order_id = ?`,
      [order.id]
    );

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: {
        ...createdRows[0],
        items: orderItems
      }
    });
  } catch (err) {
    next(err);
  }
}

async function listOrders(req, res, next) {
  try {
    const isAdmin = req.user.role === 'admin';
    const { status } = req.query;

    const conditions = [];
    const params = [];

    if (!isAdmin) {
      conditions.push('o.user_id = ?');
      params.push(req.user.id);
    }
    if (status) {
      conditions.push('o.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [orders] = await pool.query(
      `SELECT o.id, o.order_number AS orderNumber, o.user_id AS userId, u.full_name AS customerName,
              u.email AS customerEmail, o.restaurant_id AS restaurantId, r.name AS restaurantName,
              o.status, o.subtotal, o.tax_amount AS taxAmount, o.delivery_fee AS deliveryFee,
              o.total_amount AS totalAmount, o.delivery_address_snapshot AS deliveryAddress,
              o.estimated_delivery_at AS estimatedDeliveryAt, o.created_at AS createdAt,
              p.payment_method AS paymentMethod, p.payment_status AS paymentStatus
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN restaurants r ON o.restaurant_id = r.id
       LEFT JOIN payments p ON p.order_id = o.id
       ${whereClause}
       ORDER BY o.created_at DESC`,
      params
    );

    res.json({
      success: true,
      data: orders
    });
  } catch (err) {
    next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT o.id, o.order_number AS orderNumber, o.user_id AS userId, u.full_name AS customerName,
              u.email AS customerEmail, u.phone AS customerPhone,
              o.restaurant_id AS restaurantId, r.name AS restaurantName, r.address AS restaurantAddress,
              o.status, o.subtotal, o.tax_amount AS taxAmount, o.delivery_fee AS deliveryFee,
              o.total_amount AS totalAmount, o.delivery_address_snapshot AS deliveryAddress,
              o.notes, o.estimated_delivery_at AS estimatedDeliveryAt,
              o.created_at AS createdAt, o.updated_at AS updatedAt,
              p.payment_method AS paymentMethod, p.payment_status AS paymentStatus
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN restaurants r ON o.restaurant_id = r.id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      throw new NotFoundError('Order not found');
    }

    const order = rows[0];
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      throw new ForbiddenError('You are not authorized to view this order');
    }

    const [items] = await pool.query(
      `SELECT oi.id, oi.food_item_id AS foodItemId, oi.food_name_snapshot AS name,
              oi.unit_price AS unitPrice, oi.quantity, oi.line_total AS lineTotal,
              (SELECT fi.image_url FROM food_images fi WHERE fi.food_item_id = oi.food_item_id LIMIT 1) AS imageUrl
       FROM order_items oi
       WHERE oi.order_id = ?`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...order,
        items
      }
    });
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const [existing] = await pool.query('SELECT id, user_id, status FROM orders WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new NotFoundError('Order not found');
    }

    const order = existing[0];
    if (req.user.role !== 'admin') {
      if (order.user_id !== req.user.id || status !== 'Cancelled' || order.status !== 'Pending') {
        throw new ForbiddenError('Only admins can update order status');
      }
    }

    await withTransaction(async (conn) => {
      await conn.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
      if (status === 'Delivered') {
        await conn.query(
          "UPDATE payments SET payment_status = 'Paid', paid_at = NOW() WHERE order_id = ?",
          [id]
        );
      } else if (status === 'Cancelled') {
        await conn.query(
          "UPDATE payments SET payment_status = 'Failed' WHERE order_id = ? AND payment_status = 'Pending'",
          [id]
        );
      }
    });

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: { id: Number(id), status }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  listOrders,
  getOrderById,
  updateOrderStatus
};
