import { Router } from 'express';
import {
  getMovieReviews,
  getMyReviews,
  upsertReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/mine', protect, getMyReviews);
router.get('/movie/:imdbID', optionalAuth, getMovieReviews);
router.post('/movie/:imdbID', protect, upsertReview);
router.delete('/:id', protect, deleteReview);

export default router;
