const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, withTransaction } = require('../config/db');
const env = require('../config/env');
const { ConflictError, UnauthorizedError, NotFoundError } = require('../utils/errors');

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

async function register(req, res, next) {
  try {
    const { fullName, email, password, phone } = req.body;

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await withTransaction(async (conn) => {
      const [roles] = await conn.query("SELECT id FROM roles WHERE name = 'customer' LIMIT 1");
      if (roles.length === 0) {
        throw new Error('Customer role is not configured in database');
      }
      const roleId = roles[0].id;

      const [result] = await conn.query(
        'INSERT INTO users (role_id, full_name, email, password_hash, phone) VALUES (?, ?, ?, ?, ?)',
        [roleId, fullName, email, passwordHash, phone || null]
      );

      await conn.query('INSERT INTO carts (user_id) VALUES (?)', [result.insertId]);

      return {
        id: result.insertId,
        fullName,
        email,
        phone: phone || null,
        role: 'customer'
      };
    });

    const token = signToken(user);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user, token }
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.phone, u.is_active, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = ?
       LIMIT 1`,
      [email]
    );

    if (rows.length === 0) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const dbUser = rows[0];
    if (!dbUser.is_active) {
      throw new UnauthorizedError('Your account has been deactivated. Please contact support.');
    }

    const isMatch = await bcrypt.compare(password, dbUser.password_hash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const user = {
      id: dbUser.id,
      fullName: dbUser.full_name,
      email: dbUser.email,
      phone: dbUser.phone,
      role: dbUser.role
    };

    const token = signToken(user);

    res.json({
      success: true,
      message: 'Login successful',
      data: { user, token }
    });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.created_at AS createdAt, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  getMe
};
