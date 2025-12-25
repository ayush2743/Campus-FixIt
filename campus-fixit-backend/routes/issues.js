const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const { getImageUrl } = require('../utils/helpers');

router.post('/', authenticate, authorize('student'), uploadImage, async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    const userId = req.user.userId;

    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Title, description, and category are required' });
    }

    const validCategories = ['ELECTRICAL', 'WATER', 'INTERNET', 'INFRASTRUCTURE'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    if (priority) {
      const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
      if (!validPriorities.includes(priority)) {
        return res.status(400).json({ error: 'Invalid priority' });
      }
    }

    const imageUrl = getImageUrl(req, req.file);

    const result = await pool.query(
      `INSERT INTO issues (title, description, category, status, priority, image_url, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, status`,
      [title, description, category, 'OPEN', priority || null, imageUrl, userId]
    );

    const issue = result.rows[0];

    res.status(201).json({
      id: issue.id,
      status: issue.status
    });
  } catch (error) {
    console.error('Create issue error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/my', authenticate, authorize('student'), async (req, res) => {
  try {
    const userId = req.user.userId;
    const { status, category } = req.query;

    let query = `SELECT id, title, description, category, status, priority, image_url, remarks, 
                        user_id, created_at, updated_at 
                 FROM issues 
                 WHERE user_id = $1`;
    const params = [userId];

    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }

    if (category) {
      query += ' AND category = $' + (params.length + 1);
      params.push(category);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Get my issues error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
