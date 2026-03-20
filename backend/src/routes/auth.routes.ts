import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate, optionalAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { registerSchema, loginSchema } from '../validators/auth.validator.js';

const router = Router();

// Async handler wrapper
const asyncHandler = (fn: Function) => (req: any, res: any, next: any) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Public routes
router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(authController.register)
);

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(authController.login)
);

// Check auth status (can be called without auth)
router.get(
  '/check',
  optionalAuth,
  asyncHandler(authController.checkAuth)
);

// Protected routes
router.post(
  '/logout',
  authenticate,
  asyncHandler(authController.logout)
);

router.get(
  '/me',
  authenticate,
  asyncHandler(authController.getMe)
);

export default router;
