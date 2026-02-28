import { Router } from 'express';
import {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
} from '../controllers/productController';
import { authenticate } from '../middleware/auth';
import { authorize, filterFieldsByPermission } from '../middleware/authorize';
import {
    createProductValidation,
    updateProductValidation,
    productIdValidation,
    paginationValidation,
} from '../middleware/validate';
import { PERMISSIONS } from '../config/permissions';

const router = Router();

// All product routes require authentication
router.use(authenticate);

// List all products
router.get(
    '/',
    authorize(PERMISSIONS.PRODUCT_READ),
    paginationValidation,
    getProducts
);

// Get a single product
router.get(
    '/:id',
    authorize(PERMISSIONS.PRODUCT_READ),
    productIdValidation,
    getProduct
);

// Create a product (Admin only)
router.post(
    '/',
    authorize(PERMISSIONS.PRODUCT_CREATE),
    createProductValidation,
    createProduct
);

// Update a product (field-level access control)
router.put(
    '/:id',
    filterFieldsByPermission('product'),
    updateProductValidation,
    updateProduct
);

// Delete a product (Admin only)
router.delete(
    '/:id',
    authorize(PERMISSIONS.PRODUCT_DELETE),
    productIdValidation,
    deleteProduct
);

export default router;
