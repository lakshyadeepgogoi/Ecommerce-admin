import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';


export const authorize = (...requiredPermissions: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }

        const userPermissions = req.user.permissions;

        const hasAllPermissions = requiredPermissions.every((permission) =>
            userPermissions.includes(permission)
        );

        if (!hasAllPermissions) {
            const missingPermissions = requiredPermissions.filter(
                (p) => !userPermissions.includes(p)
            );

            res.status(403).json({
                success: false,
                message: 'Forbidden. You do not have permission to perform this action.',
                errors: [
                    {
                        required: requiredPermissions,
                        missing: missingPermissions,
                    },
                ],
            });
            return;
        }

        next();
    };
};


export const authorizeRole = (...allowedRoles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: `Forbidden. This action requires one of these roles: ${allowedRoles.join(', ')}`,
            });
            return;
        }

        next();
    };
};


export const filterFieldsByPermission = (resourcePrefix: string) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }

        const userPermissions = req.user.permissions;
        if (userPermissions.includes(`${resourcePrefix}:update`)) {
            next();
            return;
        }

        const allowedFields: string[] = [];
        const rejectedFields: string[] = [];

        for (const field of Object.keys(req.body)) {
            const fieldPermission = `${resourcePrefix}:update:${field}`;
            if (userPermissions.includes(fieldPermission)) {
                allowedFields.push(field);
            } else {
                rejectedFields.push(field);
            }
        }

        if (allowedFields.length === 0) {
            res.status(403).json({
                success: false,
                message: 'You do not have permission to update any of the specified fields.',
                errors: [{ rejectedFields }],
            });
            return;
        }
        const filteredBody: Record<string, any> = {};
        for (const field of allowedFields) {
            filteredBody[field] = req.body[field];
        }
        (req as any).rejectedFields = rejectedFields;
        (req as any).allowedFields = allowedFields;
        req.body = filteredBody;

        next();
    };
};
