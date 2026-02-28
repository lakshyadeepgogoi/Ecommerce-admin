import { body, param, query } from 'express-validator';

export const loginValidation = [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
];

export const createProductValidation = [
    body('name')
        .notEmpty()
        .withMessage('Product name is required')
        .isLength({ min: 2, max: 200 })
        .withMessage('Product name must be between 2 and 200 characters')
        .trim(),
    body('description')
        .notEmpty()
        .withMessage('Description is required')
        .isLength({ max: 2000 })
        .withMessage('Description must be at most 2000 characters')
        .trim(),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('sku')
        .notEmpty()
        .withMessage('SKU is required')
        .isLength({ min: 2, max: 50 })
        .withMessage('SKU must be between 2 and 50 characters')
        .trim(),
    body('inventory_quantity')
        .isInt({ min: 0 })
        .withMessage('Inventory quantity must be a non-negative integer'),
    body('status')
        .optional()
        .isIn(['active', 'inactive'])
        .withMessage('Status must be either active or inactive'),
];

export const updateProductValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid product ID'),
    body('name')
        .optional()
        .isLength({ min: 2, max: 200 })
        .withMessage('Product name must be between 2 and 200 characters')
        .trim(),
    body('description')
        .optional()
        .isLength({ max: 2000 })
        .withMessage('Description must be at most 2000 characters')
        .trim(),
    body('price')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('sku')
        .optional()
        .isLength({ min: 2, max: 50 })
        .withMessage('SKU must be between 2 and 50 characters')
        .trim(),
    body('inventory_quantity')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Inventory quantity must be a non-negative integer'),
    body('status')
        .optional()
        .isIn(['active', 'inactive'])
        .withMessage('Status must be either active or inactive'),
];

export const productIdValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid product ID'),
];

export const paginationValidation = [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    query('search')
        .optional()
        .trim(),
    query('status')
        .optional()
        .isIn(['active', 'inactive'])
        .withMessage('Status filter must be active or inactive'),
];
