import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import movieRoutes from './movieRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/movies', movieRoutes);

// Future API routes from the project proposal:
// router.use('/statistics', statisticsRoutes);

export default router;
