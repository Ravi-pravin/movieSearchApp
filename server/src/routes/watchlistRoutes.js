import { Router } from 'express';
import {
  getWatchlist,
  addToWatchlist,
  updateWatchlistItem,
  removeFromWatchlist,
} from '../controllers/watchlistController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', getWatchlist);
router.post('/', addToWatchlist);
router.patch('/:imdbID', updateWatchlistItem);
router.delete('/:imdbID', removeFromWatchlist);

export default router;
