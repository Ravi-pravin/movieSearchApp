import { Router } from 'express';
import {
  getTrending,
  searchMovies,
  getFreeMovies,
  getMovieTrailer,
  getMovieById,
} from '../controllers/movieController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/trending', getTrending);
router.get('/search', searchMovies);
router.get('/free', getFreeMovies);
router.get('/:imdbID/trailer', getMovieTrailer);
router.get('/:imdbID', optionalAuth, getMovieById);

export default router;
