import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import User from '../models/User';
import Role from '../models/Role';
import { AuthRequest } from '../types';
import { createAuditLog } from '../services/auditService';


export const login = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        // Validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array(),
            });
            return;
        }

        const { email, password } = req.body;

        // Find user with password field included
        const user = await User.findOne({ email }).select('+password').populate('role');

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
            return;
        }

        // Compare passwords
        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            // Log failed login attempt
            await createAuditLog({
                userId: user._id.toString(),
                userName: user.name,
                userEmail: user.email,
                action: 'LOGIN_FAILED',
                resource: 'auth',
                ipAddress: req.ip || 'unknown',
            });

            res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
            return;
        }

        const role = user.role as any;

        // Generate JWT
        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                role: role.name,
                permissions: role.permissions,
            },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '24h' } as jwt.SignOptions
        );

        // Log successful login
        await createAuditLog({
            userId: user._id.toString(),
            userName: user.name,
            userEmail: user.email,
            action: 'LOGIN',
            resource: 'auth',
            ipAddress: req.ip || 'unknown',
        });

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: role.name,
                    permissions: role.permissions,
                },
            },
        });
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

/**
 * GET /api/auth/me
 * Returns the current authenticated user's profile.
 */
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated.',
            });
            return;
        }

        const user = await User.findById(req.user.userId).populate('role');

        if (!user) {
            res.status(404).json({
                success: false,
                message: 'User not found.',
            });
            return;
        }

        const role = user.role as any;

        res.status(200).json({
            success: true,
            message: 'User profile retrieved',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: role.name,
                permissions: role.permissions,
            },
        });
    } catch (error: any) {
        console.error('GetMe error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};
