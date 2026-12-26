import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    const app = createApp();

    app.listen(PORT, () => {
      console.log(`MovieHub API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start MovieHub server:', err.message);
    process.exit(1);
  }
}

startServer();
