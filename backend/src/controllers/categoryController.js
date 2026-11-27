const { pool } = require('../config/db');
const { NotFoundError, ConflictError } = require('../utils/errors');
const { slugify } = require('../utils/pricing');

async function listCategories(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.name, c.slug, c.description, c.image_url AS imageUrl, c.is_active AS isActive,
              (SELECT COUNT(*) FROM food_items f WHERE f.category_id = c.id AND f.is_available = 1) AS itemCount
       FROM categories c
       WHERE c.is_active = 1
       ORDER BY c.name ASC`
    );

    res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, description, imageUrl } = req.body;
    const slug = slugify(name);

    const [existing] = await pool.query('SELECT id FROM categories WHERE name = ? OR slug = ?', [name, slug]);
    if (existing.length > 0) {
      throw new ConflictError('Category already exists');
    }

    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description, image_url) VALUES (?, ?, ?, ?)',
      [name, slug, description || null, imageUrl || null]
    );

    const [rows] = await pool.query(
      'SELECT id, name, slug, description, image_url AS imageUrl, is_active AS isActive FROM categories WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, imageUrl, isActive } = req.body;
    const slug = slugify(name);

    const [result] = await pool.query(
      'UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, is_active = ? WHERE id = ?',
      [name, slug, description || null, imageUrl || null, isActive === undefined ? 1 : isActive ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      throw new NotFoundError('Category not found');
    }

    const [rows] = await pool.query(
      'SELECT id, name, slug, description, image_url AS imageUrl, is_active AS isActive FROM categories WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('UPDATE categories SET is_active = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundError('Category not found');
    }
    res.json({
      success: true,
      message: 'Category deactivated successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
