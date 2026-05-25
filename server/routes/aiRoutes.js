import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { generateInsights, predictSpending } from '../controllers/aiController.js';

const router = express.Router();

router.use(protect);

router.get('/insights', generateInsights);
router.get('/predict', predictSpending);

export default router;
