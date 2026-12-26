import { WatchlistItem } from '../models/WatchlistItem.js';

export async function getWatchlist(req, res, next) {
  try {
    const { status } = req.query;
    const filter = { user: req.user._id };

    if (status && ['plan_to_watch', 'watching', 'watched'].includes(String(status))) {
      filter.status = String(status);
    }

    const [items, countsAgg] = await Promise.all([
      WatchlistItem.find(filter).sort({ updatedAt: -1 }),
      WatchlistItem.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const counts = {
      all: 0,
      plan_to_watch: 0,
      watching: 0,
      watched: 0,
    };

    for (const row of countsAgg) {
      counts[row._id] = row.count;
      counts.all += row.count;
    }

    res.json({ items, counts });
  } catch (err) {
    next(err);
  }
}

export async function addToWatchlist(req, res, next) {
  try {
    const { imdbID, title, year, poster, type, imdbRating, status, notes } = req.body;

    if (!imdbID || !title) {
      return res.status(400).json({ message: 'imdbID and title are required.' });
    }

    const item = await WatchlistItem.findOneAndUpdate(
      { user: req.user._id, imdbID: String(imdbID).trim() },
      {
        $set: {
          title: String(title).trim(),
          year: year ? String(year).trim() : '',
          poster: poster || 'N/A',
          type: type || 'movie',
          ...(imdbRating !== undefined ? { imdbRating: String(imdbRating) } : {}),
          ...(status ? { status } : {}),
          ...(notes !== undefined ? { notes: String(notes).trim() } : {}),
        },
        $setOnInsert: {
          user: req.user._id,
          imdbID: String(imdbID).trim(),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

export async function updateWatchlistItem(req, res, next) {
  try {
    const { imdbID } = req.params;
    const { status, notes } = req.body;

    const updates = {};
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = String(notes).trim();

    const item = await WatchlistItem.findOneAndUpdate(
      { user: req.user._id, imdbID },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Watchlist item not found.' });
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
}

export async function removeFromWatchlist(req, res, next) {
  try {
    const { imdbID } = req.params;
    const deleted = await WatchlistItem.findOneAndDelete({ user: req.user._id, imdbID });

    if (!deleted) {
      return res.status(404).json({ message: 'Watchlist item not found.' });
    }

    res.json({ message: 'Removed from watchlist.', imdbID });
  } catch (err) {
    next(err);
  }
}
