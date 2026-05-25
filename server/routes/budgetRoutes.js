import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { setBudget, getBudget, updateBudget } from '../controllers/budgetController.js';

const router = express.Router();

router.use(protect);

router.get('/', getBudget);
router.post('/', setBudget);
router.put('/', updateBudget);

export default router;
