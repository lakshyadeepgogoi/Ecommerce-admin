import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Role from '../models/Role';
import { AuthRequest, JwtPayload } from '../types';


export const authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.',
            });
            return;
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            res.status(401).json({
                success: false,
                message: 'Access denied. Invalid token format.',
            });
            return;
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'fallback_secret'
        ) as JwtPayload;

        // Verify user still exists
        const user = await User.findById(decoded.userId).populate('role');
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Token is valid but user no longer exists.',
            });
            return;
        }

        const role = await Role.findById(user.role);
        if (!role) {
            res.status(401).json({
                success: false,
                message: 'User role not found.',
            });
            return;
        }

        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: role.name,
            permissions: role.permissions,
        };

        next();
    } catch (error: any) {
        if (error.name === 'TokenExpiredError') {
            res.status(401).json({
                success: false,
                message: 'Token has expired. Please login again.',
            });
            return;
        }

        if (error.name === 'JsonWebTokenError') {
            res.status(401).json({
                success: false,
                message: 'Invalid token.',
            });
            return;
        }

        res.status(500).json({
            success: false,
            message: 'Internal server error during authentication.',
        });
    }
};
