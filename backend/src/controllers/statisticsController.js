import { statisticsService } from '../services/statisticsService.js';

export const getStatistics = async (_req, res) => {
  const statistics = await statisticsService.getStatistics();
  res.status(200).json({
    status: 'ok',
    data: statistics,
  });
};
