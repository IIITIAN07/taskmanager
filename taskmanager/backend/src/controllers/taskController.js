const { query } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response.utils');
const { validationResult } = require('express-validator');

const getAllTasks = async (req, res) => {
  try {
    const { status, priority, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const isAdmin = req.user.role === 'admin';

    let base = `FROM tasks t JOIN users u ON t.user_id = u.id WHERE 1=1`;
    const params = [];
    let p = 1;

    if (!isAdmin) { base += ` AND t.user_id = $${p++}`; params.push(req.user.id); }
    if (status) { base += ` AND t.status = $${p++}`; params.push(status); }
    if (priority) { base += ` AND t.priority = $${p++}`; params.push(priority); }

    const countRes = await query(`SELECT COUNT(*) ${base}`, params);
    const total = parseInt(countRes.rows[0].count);

    const dataParams = [...params, parseInt(limit), offset];
    const dataRes = await query(
      `SELECT t.*, u.username ${base} ORDER BY t.created_at DESC LIMIT $${p++} OFFSET $${p++}`,
      dataParams
    );

    return successResponse(res, {
      tasks: dataRes.rows,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    console.error('Get tasks error:', err);
    return errorResponse(res, 'Failed to get tasks', 500);
  }
};

const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user.role === 'admin';
    let q = `SELECT t.*, u.username FROM tasks t JOIN users u ON t.user_id = u.id WHERE t.id = $1`;
    const params = [id];
    if (!isAdmin) { q += ' AND t.user_id = $2'; params.push(req.user.id); }
    const result = await query(q, params);
    if (result.rows.length === 0) return errorResponse(res, 'Task not found', 404);
    return successResponse(res, { task: result.rows[0] });
  } catch (err) {
    return errorResponse(res, 'Failed to get task', 500);
  }
};

const createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());

  const { title, description, priority = 'medium', due_date } = req.body;
  try {
    const result = await query(
      `INSERT INTO tasks (user_id, title, description, priority, due_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, title, description || null, priority, due_date || null]
    );
    return successResponse(res, { task: result.rows[0] }, 'Task created successfully', 201);
  } catch (err) {
    console.error('Create task error:', err);
    return errorResponse(res, 'Failed to create task', 500);
  }
};

const updateTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());

  const { id } = req.params;
  const { title, description, status, priority, due_date } = req.body;
  const isAdmin = req.user.role === 'admin';

  try {
    let checkQ = 'SELECT id FROM tasks WHERE id = $1';
    const checkP = [id];
    if (!isAdmin) { checkQ += ' AND user_id = $2'; checkP.push(req.user.id); }
    const existing = await query(checkQ, checkP);
    if (existing.rows.length === 0) return errorResponse(res, 'Task not found', 404);

    const sets = []; const vals = []; let pi = 1;
    if (title !== undefined) { sets.push(`title = $${pi++}`); vals.push(title); }
    if (description !== undefined) { sets.push(`description = $${pi++}`); vals.push(description); }
    if (status !== undefined) { sets.push(`status = $${pi++}`); vals.push(status); }
    if (priority !== undefined) { sets.push(`priority = $${pi++}`); vals.push(priority); }
    if (due_date !== undefined) { sets.push(`due_date = $${pi++}`); vals.push(due_date); }

    if (sets.length === 0) return errorResponse(res, 'No fields to update', 400);

    vals.push(id);
    const result = await query(`UPDATE tasks SET ${sets.join(', ')} WHERE id = $${pi} RETURNING *`, vals);
    return successResponse(res, { task: result.rows[0] }, 'Task updated successfully');
  } catch (err) {
    console.error('Update task error:', err);
    return errorResponse(res, 'Failed to update task', 500);
  }
};

const deleteTask = async (req, res) => {
  const { id } = req.params;
  const isAdmin = req.user.role === 'admin';
  try {
    let q = 'DELETE FROM tasks WHERE id = $1';
    const params = [id];
    if (!isAdmin) { q += ' AND user_id = $2'; params.push(req.user.id); }
    q += ' RETURNING id';
    const result = await query(q, params);
    if (result.rows.length === 0) return errorResponse(res, 'Task not found', 404);
    return successResponse(res, null, 'Task deleted successfully');
  } catch (err) {
    return errorResponse(res, 'Failed to delete task', 500);
  }
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask };
