import { Router } from 'express';
import * as signalController from '../controllers/signal.controller.js';
import { authenticate, authorize, optionalAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createSignalSchema,
  updateSignalSchema,
  listSignalsSchema,
  idParamSchema,
} from '../validators/signal.validator.js';

const router = Router();

// Async handler wrapper
const asyncHandler = (fn: Function) => (req: any, res: any, next: any) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// User-specific routes (must come before /:id)
router.get(
  '/my',
  authenticate,
  validate(listSignalsSchema),
  asyncHandler(signalController.getMySignals)
);

router.get(
  '/stats',
  authenticate,
  asyncHandler(signalController.getMyStats)
);

// Admin routes (must come before /:id)
router.get(
  '/admin/all',
  authenticate,
  authorize('ADMIN'),
  validate(listSignalsSchema),
  asyncHandler(signalController.adminGetAllSignals)
);

router.get(
  '/admin/platform-stats',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(signalController.adminGetPlatformStats)
);

// Public routes - list and get signals
router.get(
  '/',
  optionalAuth,
  validate(listSignalsSchema),
  asyncHandler(signalController.getSignals)
);

router.get(
  '/:id',
  optionalAuth,
  validate(idParamSchema),
  asyncHandler(signalController.getSignalById)
);

// Protected routes - create, update, delete signals
router.post(
  '/',
  authenticate,
  validate(createSignalSchema),
  asyncHandler(signalController.createSignal)
);

router.put(
  '/:id',
  authenticate,
  validate(updateSignalSchema),
  asyncHandler(signalController.updateSignal)
);

router.delete(
  '/:id',
  authenticate,
  validate(idParamSchema),
  asyncHandler(signalController.deleteSignal)
);

export default router;
