import { Router } from 'express';
import authRoutes from './auth.routes.js';
import signalRoutes from './signal.routes.js';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SignalVault API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/signals', signalRoutes);

export default router;
