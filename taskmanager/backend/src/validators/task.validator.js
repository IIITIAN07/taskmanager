const { body } = require('express-validator');

const createTaskValidator = [
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title must be 1-100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 chars'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority: low, medium, or high'),
  body('due_date').optional().isISO8601().withMessage('Due date must be a valid ISO date'),
];

const updateTaskValidator = [
  body('title').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Title must be 1-100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 chars'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority: low, medium, or high'),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']).withMessage('Invalid status'),
  body('due_date').optional().isISO8601().withMessage('Due date must be a valid ISO date'),
];

module.exports = { createTaskValidator, updateTaskValidator };
