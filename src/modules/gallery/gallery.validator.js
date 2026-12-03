import { body } from 'express-validator';

export const galleryValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('image').trim().isURL().withMessage('Image must be a valid URL'),
  body('category').optional({ checkFalsy: true }).trim(),
  body('description').optional({ checkFalsy: true }).trim(),
  body('location').optional({ checkFalsy: true }).trim(),
  body('eventDate').optional({ checkFalsy: true }).trim(),
  body('clientName').optional({ checkFalsy: true }).trim(),
  body('projectUrl').optional({ checkFalsy: true }).isURL().withMessage('Reference URL must be valid'),
  body('order').optional({ checkFalsy: true }).isNumeric().withMessage('Order must be a number'),
  body('isActive').optional().isBoolean(),
  body('featured').optional().isBoolean(),
];
