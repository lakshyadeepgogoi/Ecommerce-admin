import { Request } from 'express';

export interface JwtPayload {
    userId: string;
    email: string;
    role: string;
    permissions: string[];
}

export interface AuthRequest extends Request {
    user?: JwtPayload;
}

export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    errors?: any[];
}
