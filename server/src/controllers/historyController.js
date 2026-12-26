import { SearchHistory } from '../models/SearchHistory.js';

const MAX_HISTORY_ITEMS = 10;

export async function getHistory(req, res, next) {
  try {
    const history = await SearchHistory.find({ user: req.user._id })
      .sort({ searchedAt: -1 })
      .limit(MAX_HISTORY_ITEMS);

    res.json({ history });
  } catch (err) {
    next(err);
  }
}

export async function recordHistory(req, res, next) {
  try {
    const { query, type = '', year = '' } = req.body;
    const trimmed = String(query || '').trim();

    if (!trimmed) {
      return res.status(400).json({ message: 'Search query is required.' });
    }

    const entry = await SearchHistory.findOneAndUpdate(
      { user: req.user._id, query: trimmed },
      {
        $set: {
          type: String(type || ''),
          year: String(year || ''),
          searchedAt: new Date(),
        },
        $setOnInsert: {
          user: req.user._id,
          query: trimmed,
        },
      },
      { new: true, upsert: true }
    );

    // Keep only the latest MAX_HISTORY_ITEMS entries per user
    const oldEntries = await SearchHistory.find({ user: req.user._id })
      .sort({ searchedAt: -1 })
      .skip(MAX_HISTORY_ITEMS)
      .select('_id');

    if (oldEntries.length > 0) {
      await SearchHistory.deleteMany({ _id: { $in: oldEntries.map((e) => e._id) } });
    }

    res.status(201).json({ entry });
  } catch (err) {
    next(err);
  }
}

export async function deleteHistoryItem(req, res, next) {
  try {
    const { id } = req.params;
    await SearchHistory.findOneAndDelete({ _id: id, user: req.user._id });
    res.json({ message: 'History item removed.' });
  } catch (err) {
    next(err);
  }
}

export async function clearHistory(req, res, next) {
  try {
    await SearchHistory.deleteMany({ user: req.user._id });
    res.json({ message: 'Search history cleared.' });
  } catch (err) {
    next(err);
  }
}
