import mongoose from 'mongoose';

const globalForMongoose = globalThis;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (globalForMongoose.__moviehubMongoosePromise) {
    return globalForMongoose.__moviehubMongoosePromise;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/moviehub';

  mongoose.set('strictQuery', true);

  globalForMongoose.__moviehubMongoosePromise = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 8000,
    })
    .then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    })
    .catch((err) => {
      globalForMongoose.__moviehubMongoosePromise = null;
      throw err;
    });

  return globalForMongoose.__moviehubMongoosePromise;
}
