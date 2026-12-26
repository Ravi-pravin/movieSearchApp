import { Router } from 'express';
import {
  getHistory,
  recordHistory,
  deleteHistoryItem,
  clearHistory,
} from '../controllers/historyController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', getHistory);
router.post('/', recordHistory);
router.delete('/', clearHistory);
router.delete('/:id', deleteHistoryItem);

export default router;
