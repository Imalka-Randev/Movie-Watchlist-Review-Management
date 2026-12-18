import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import movieRoutes from './movieRoutes.js';
import statisticsRoutes from './statisticsRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/movies', movieRoutes);
router.use('/statistics', statisticsRoutes);

export default router;
