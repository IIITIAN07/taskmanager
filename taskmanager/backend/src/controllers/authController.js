const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response.utils');
const { validationResult } = require('express-validator');

const generateToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());

  const { username, email, password } = req.body;
  try {
    const existing = await query(
      'SELECT id FROM users WHERE email = $1 OR username = $2', [email, username]
    );
    if (existing.rows.length > 0)
      return errorResponse(res, 'User with this email or username already exists', 409);

    const passwordHash = await bcrypt.hash(password, 12);
    const assignedRole = req.body.role === 'admin' && process.env.ALLOW_ADMIN_REGISTER === 'true' ? 'admin' : 'user';

    const result = await query(
      `INSERT INTO users (username, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, role, created_at`,
      [username, email, passwordHash, assignedRole]
    );
    const user = result.rows[0];
    const token = generateToken(user);
    return successResponse(res, { user, token }, 'User registered successfully', 201);
  } catch (err) {
    console.error('Register error:', err);
    return errorResponse(res, 'Registration failed', 500);
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());

  const { email, password } = req.body;
  try {
    const result = await query(
      'SELECT id, username, email, password_hash, role, is_active FROM users WHERE email = $1',
      [email]
    );
    if (result.rows.length === 0) return errorResponse(res, 'Invalid credentials', 401);

    const user = result.rows[0];
    if (!user.is_active) return errorResponse(res, 'Account has been deactivated', 401);

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return errorResponse(res, 'Invalid credentials', 401);

    const { password_hash, ...safeUser } = user;
    const token = generateToken(safeUser);
    return successResponse(res, { user: safeUser, token }, 'Login successful');
  } catch (err) {
    console.error('Login error:', err);
    return errorResponse(res, 'Login failed', 500);
  }
};

const getProfile = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, username, email, role, is_active, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) return errorResponse(res, 'User not found', 404);
    return successResponse(res, { user: result.rows[0] });
  } catch (err) {
    return errorResponse(res, 'Failed to get profile', 500);
  }
};

module.exports = { register, login, getProfile };
