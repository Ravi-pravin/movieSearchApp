import { connectDB } from '../server/src/config/db.js';
import { createApp } from '../server/src/app.js';

const app = createApp();

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Bootstrap Error]', err);
    const hasMongoUri = Boolean(process.env.MONGODB_URI);
    const rawMsg = String(err?.message || 'Unknown database error').replace(
      /mongodb(\+srv)?:\/\/[^@\s]+@/gi,
      'mongodb$1://<redacted>@'
    );
    return res.status(500).json({
      message: 'Database connection failed. Check MONGODB_URI and Atlas Network Access.',
      hasMongoUri,
      errorType: err?.name || 'Error',
      detail: rawMsg,
    });
  }
}
