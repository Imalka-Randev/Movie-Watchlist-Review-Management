import { Router } from 'express';
import healthRoutes from './healthRoutes.js';

const router = Router();

router.use('/health', healthRoutes);

// Future API routes from the project proposal:
// router.use('/movies', movieRoutes);
// router.use('/statistics', statisticsRoutes);

export default router;
