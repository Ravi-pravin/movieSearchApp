import mongoose from 'mongoose';

const watchlistItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    imdbID: {
      type: String,
      required: [true, 'IMDb ID is required'],
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
    },
    year: {
      type: String,
      default: '',
      trim: true,
    },
    poster: {
      type: String,
      default: 'N/A',
    },
    type: {
      type: String,
      default: 'movie',
      trim: true,
    },
    imdbRating: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['plan_to_watch', 'watching', 'watched'],
      default: 'plan_to_watch',
    },
    notes: {
      type: String,
      default: '',
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      trim: true,
    },
  },
  { timestamps: true }
);

watchlistItemSchema.index({ user: 1, imdbID: 1 }, { unique: true });

export const WatchlistItem = mongoose.model('WatchlistItem', watchlistItemSchema);
