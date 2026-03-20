/**
 * SignalVault - User Routes
 */

import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';
import {
  validate,
  updateUserSchema,
  userIdSchema,
  updateUserRoleSchema,
} from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const router = Router();

// Admin routes
router.get(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(userController.getAllUsers)
);

// Get user by ID (authenticated users)
router.get(
  '/:id',
  authenticate,
  validate(userIdSchema),
  asyncHandler(userController.getUserById)
);

// Update user profile
router.put(
  '/:id',
  authenticate,
  validate({ ...userIdSchema, ...updateUserSchema }),
  asyncHandler(userController.updateUser)
);

// Admin: Update user role
router.patch(
  '/:id/role',
  authenticate,
  requireAdmin,
  validate(updateUserRoleSchema),
  asyncHandler(userController.updateUserRole)
);

// Admin: Toggle user status
router.patch(
  '/:id/status',
  authenticate,
  requireAdmin,
  validate(userIdSchema),
  asyncHandler(userController.toggleUserStatus)
);

// Admin: Delete user
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  validate(userIdSchema),
  asyncHandler(userController.deleteUser)
);

export default router;
