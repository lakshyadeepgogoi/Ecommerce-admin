import { Router } from 'express';
import { login, getMe } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { loginValidation } from '../middleware/validate';

const router = Router();

//  Login
router.post('/login', loginValidation, login);

// (protected)
router.get('/me', authenticate, getMe);

export default router;
