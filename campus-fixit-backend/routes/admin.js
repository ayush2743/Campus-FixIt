const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/issues', authenticate, authorize('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, category, status, priority, image_url, remarks, 
              user_id, created_at, updated_at 
       FROM issues 
       ORDER BY created_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get all issues error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/issues/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks, priority } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    if (priority) {
      const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
      if (!validPriorities.includes(priority)) {
        return res.status(400).json({ error: 'Invalid priority' });
      }
    }

    const issueCheck = await pool.query('SELECT id FROM issues WHERE id = $1', [id]);
    if (issueCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    await pool.query(
      `UPDATE issues 
       SET status = $1, remarks = $2, priority = $3, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $4`,
      [status, remarks || null, priority || null, id]
    );

    res.json({ message: 'Issue updated successfully' });
  } catch (error) {
    console.error('Update issue error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
