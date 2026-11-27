const { pool, withTransaction } = require('../config/db');
const { NotFoundError } = require('../utils/errors');

async function updateProfile(req, res, next) {
  try {
    const { fullName, phone } = req.body;
    await pool.query(
      'UPDATE users SET full_name = ?, phone = ? WHERE id = ?',
      [fullName, phone || null, req.user.id]
    );

    const [rows] = await pool.query(
      `SELECT u.id, u.full_name AS fullName, u.email, u.phone, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [req.user.id]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function getAddresses(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT id, label, street_address AS streetAddress, apartment, city, state,
              postal_code AS postalCode, country, is_default AS isDefault
       FROM addresses
       WHERE user_id = ?
       ORDER BY is_default DESC, id DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    next(err);
  }
}

async function addAddress(req, res, next) {
  try {
    const { label, streetAddress, apartment, city, state, postalCode, country, isDefault } = req.body;

    const addressId = await withTransaction(async (conn) => {
      if (isDefault) {
        await conn.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
      }

      const [result] = await conn.query(
        `INSERT INTO addresses (user_id, label, street_address, apartment, city, state, postal_code, country, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          label || 'Home',
          streetAddress,
          apartment || null,
          city,
          state,
          postalCode,
          country || 'United States',
          isDefault ? 1 : 0
        ]
      );
      return result.insertId;
    });

    const [rows] = await pool.query(
      `SELECT id, label, street_address AS streetAddress, apartment, city, state,
              postal_code AS postalCode, country, is_default AS isDefault
       FROM addresses WHERE id = ?`,
      [addressId]
    );

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function updateAddress(req, res, next) {
  try {
    const { id } = req.params;
    const { label, streetAddress, apartment, city, state, postalCode, country, isDefault } = req.body;

    const [existing] = await pool.query(
      'SELECT id FROM addresses WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (existing.length === 0) {
      throw new NotFoundError('Address not found');
    }

    await withTransaction(async (conn) => {
      if (isDefault) {
        await conn.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
      }
      await conn.query(
        `UPDATE addresses
         SET label = ?, street_address = ?, apartment = ?, city = ?, state = ?,
             postal_code = ?, country = ?, is_default = ?
         WHERE id = ? AND user_id = ?`,
        [
          label || 'Home',
          streetAddress,
          apartment || null,
          city,
          state,
          postalCode,
          country || 'United States',
          isDefault ? 1 : 0,
          id,
          req.user.id
        ]
      );
    });

    const [rows] = await pool.query(
      `SELECT id, label, street_address AS streetAddress, apartment, city, state,
              postal_code AS postalCode, country, is_default AS isDefault
       FROM addresses WHERE id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function deleteAddress(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query(
      'DELETE FROM addresses WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      throw new NotFoundError('Address not found');
    }

    res.json({
      success: true,
      message: 'Address deleted successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  updateProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress
};
