import { Response } from 'express';
import { validationResult } from 'express-validator';
import Product from '../models/Product';
import { AuthRequest } from '../types';
import { createAuditLog, calculateChanges } from '../services/auditService';


export const getProducts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array(),
            });
            return;
        }

        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const search = req.query.search as string;
        const status = req.query.status as string;

        // Build filter
        const filter: Record<string, any> = {};

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        if (status) {
            filter.status = status;
        }

        const total = await Product.countDocuments(filter);
        const products = await Product.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: 'Products retrieved successfully',
            data: {
                products,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total,
                    limit,
                },
            },
        });
    } catch (error: any) {
        console.error('Get products error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};


export const getProduct = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array(),
            });
            return;
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Product retrieved successfully',
            data: product,
        });
    } catch (error: any) {
        console.error('Get product error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};


export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array(),
            });
            return;
        }

        const { name, description, price, sku, inventory_quantity, status } = req.body;

        // Check for duplicate SKU
        const existingProduct = await Product.findOne({ sku: sku.toUpperCase() });
        if (existingProduct) {
            res.status(400).json({
                success: false,
                message: `Product with SKU "${sku}" already exists.`,
            });
            return;
        }

        const product = await Product.create({
            name,
            description,
            price,
            sku: sku.toUpperCase(),
            inventory_quantity,
            status: status || 'active',
        });

        // Audit log
        await createAuditLog({
            userId: req.user!.userId,
            userName: req.user!.email,
            userEmail: req.user!.email,
            action: 'CREATE',
            resource: 'product',
            resourceId: product._id.toString(),
            changes: {
                name: { from: null, to: name },
                price: { from: null, to: price },
                sku: { from: null, to: sku },
                status: { from: null, to: status || 'active' },
            },
            ipAddress: req.ip || 'unknown',
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    } catch (error: any) {
        console.error('Create product error:', error);
        if (error.code === 11000) {
            res.status(400).json({
                success: false,
                message: 'A product with this SKU already exists.',
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};


export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array(),
            });
            return;
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
            return;
        }

        // Calculate changes for audit log before updating
        const updateFields = ['name', 'description', 'price', 'sku', 'inventory_quantity', 'status'];
        const oldData: Record<string, any> = {};
        updateFields.forEach((field) => {
            oldData[field] = (product as any)[field];
        });

        const changes = calculateChanges(oldData, req.body, updateFields);

        // Check for duplicate SKU if SKU is being updated
        if (req.body.sku) {
            const existingProduct = await Product.findOne({
                sku: req.body.sku.toUpperCase(),
                _id: { $ne: req.params.id },
            });
            if (existingProduct) {
                res.status(400).json({
                    success: false,
                    message: `Product with SKU "${req.body.sku}" already exists.`,
                });
                return;
            }
            req.body.sku = req.body.sku.toUpperCase();
        }

        // Apply updates
        Object.assign(product, req.body);
        await product.save();

        // Audit log
        if (Object.keys(changes).length > 0) {
            await createAuditLog({
                userId: req.user!.userId,
                userName: req.user!.email,
                userEmail: req.user!.email,
                action: 'UPDATE',
                resource: 'product',
                resourceId: product._id.toString(),
                changes,
                ipAddress: req.ip || 'unknown',
            });
        }

        // Include info about rejected fields if any (from field-level filtering)
        const rejectedFields = (req as any).rejectedFields || [];

        res.status(200).json({
            success: true,
            message: rejectedFields.length > 0
                ? `Product updated. Note: You don't have permission to modify: ${rejectedFields.join(', ')}`
                : 'Product updated successfully',
            data: product,
            ...(rejectedFields.length > 0 && { rejectedFields }),
        });
    } catch (error: any) {
        console.error('Update product error:', error);
        if (error.code === 11000) {
            res.status(400).json({
                success: false,
                message: 'A product with this SKU already exists.',
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

/**
 * DELETE /api/products/:id
 * Soft delete a product (Admin only).
 */
export const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array(),
            });
            return;
        }

        // Use findOneAndUpdate to bypass the soft-delete pre-query middleware
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, deletedAt: null },
            { deletedAt: new Date() },
            { new: false }
        );

        if (!product) {
            res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
            return;
        }

        // Audit log
        await createAuditLog({
            userId: req.user!.userId,
            userName: req.user!.email,
            userEmail: req.user!.email,
            action: 'DELETE',
            resource: 'product',
            resourceId: product._id.toString(),
            changes: {
                status: { from: product.status, to: 'deleted (soft)' },
            },
            ipAddress: req.ip || 'unknown',
        });

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
        });
    } catch (error: any) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};
