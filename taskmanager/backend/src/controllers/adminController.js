const { query } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response.utils');

const getAllUsers = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, username, email, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    return successResponse(res, { users: result.rows });
  } catch (err) {
    return errorResponse(res, 'Failed to get users', 500);
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const result = await query(
      'UPDATE users SET is_active = NOT is_active WHERE id = $1 RETURNING id, username, email, is_active',
      [req.params.id]
    );
    if (result.rows.length === 0) return errorResponse(res, 'User not found', 404);
    return successResponse(res, { user: result.rows[0] }, 'User status updated');
  } catch (err) {
    return errorResponse(res, 'Failed to update user', 500);
  }
};

const getStats = async (req, res) => {
  try {
    const [users, tasks, byStatus, byPriority] = await Promise.all([
      query('SELECT COUNT(*) FROM users'),
      query('SELECT COUNT(*) FROM tasks'),
      query("SELECT status, COUNT(*) FROM tasks GROUP BY status"),
      query("SELECT priority, COUNT(*) FROM tasks GROUP BY priority"),
    ]);
    return successResponse(res, {
      totalUsers: parseInt(users.rows[0].count),
      totalTasks: parseInt(tasks.rows[0].count),
      tasksByStatus: byStatus.rows,
      tasksByPriority: byPriority.rows,
    });
  } catch (err) {
    return errorResponse(res, 'Failed to get stats', 500);
  }
};

module.exports = { getAllUsers, toggleUserStatus, getStats };
