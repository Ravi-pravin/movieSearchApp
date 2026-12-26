import { Review } from '../models/Review.js';

export async function getMovieReviews(req, res, next) {
  try {
    const { imdbID } = req.params;

    const [reviews, statsAgg] = await Promise.all([
      Review.find({ imdbID })
        .populate('user', 'name avatarColor')
        .sort({ updatedAt: -1 }),
      Review.aggregate([
        { $match: { imdbID } },
        {
          $group: {
            _id: '$imdbID',
            avgRating: { $avg: '$rating' },
            reviewCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const stats = statsAgg[0]
      ? { avgRating: Number(statsAgg[0].avgRating.toFixed(1)), reviewCount: statsAgg[0].reviewCount }
      : { avgRating: null, reviewCount: 0 };

    const userReview = req.user
      ? reviews.find((r) => String(r.user?._id) === String(req.user._id)) || null
      : null;

    res.json({ reviews, stats, userReview });
  } catch (err) {
    next(err);
  }
}

export async function getMyReviews(req, res, next) {
  try {
    const reviews = await Review.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}

export async function upsertReview(req, res, next) {
  try {
    const { imdbID } = req.params;
    const { rating, comment, movieTitle, moviePoster } = req.body;

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5.' });
    }

    if (!comment || String(comment).trim().length < 3) {
      return res.status(400).json({ message: 'Please write a review of at least 3 characters.' });
    }

    if (!movieTitle) {
      return res.status(400).json({ message: 'Movie title is required.' });
    }

    const review = await Review.findOneAndUpdate(
      { user: req.user._id, imdbID },
      {
        $set: {
          rating: numericRating,
          comment: String(comment).trim(),
          movieTitle: String(movieTitle).trim(),
          moviePoster: moviePoster || 'N/A',
        },
        $setOnInsert: {
          user: req.user._id,
          imdbID,
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('user', 'name avatarColor');

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    const review = await Review.findOneAndDelete({ _id: id, user: req.user._id });

    if (!review) {
      return res.status(404).json({ message: 'Review not found or not authorized to delete.' });
    }

    res.json({ message: 'Review deleted.', id, imdbID: review.imdbID });
  } catch (err) {
    next(err);
  }
}
