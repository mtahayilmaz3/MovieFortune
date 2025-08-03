import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

// === GLOBAL MONGOOSE CACHE ===
let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectMongoDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

// === SCHEMA & MODEL ===
const watchedMovieSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  movieId: { type: String, required: true },
});
watchedMovieSchema.index({ userId: 1, movieId: 1 }, { unique: true });

const WatchedMovie =
  mongoose.models.WatchedMovie || mongoose.model('WatchedMovie', watchedMovieSchema);

// === JWT TOKEN VERIFY ===
function verifyToken(authHeader) {
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');
  return jwt.verify(token, process.env.JWT_SECRET);
}

// === MAIN HANDLER ===
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await connectMongoDB();

    const user = verifyToken(req.headers.authorization);
    const userId = user.userId || user.id; // hangisini gönderdiysen ona göre al

    if (!userId) {
      return res.status(403).json({ error: 'User ID not found in token.' });
    }

    if (req.method === 'GET') {
      const watched = await WatchedMovie.find({ userId });
      return res.status(200).json(watched.map((w) => w.movieId));
    }

    if (req.method === 'POST') {
      const { movieId } = req.body;
      if (!movieId) return res.status(400).json({ error: 'Movie ID is required' });

      const watchedMovie = new WatchedMovie({ userId, movieId });
      await watchedMovie.save();

      return res.status(201).json({ message: 'Movie added to watched list' });
    }

    if (req.method === 'DELETE') {
      const { movieId } = req.body;
      if (!movieId) return res.status(400).json({ error: 'Movie ID is required' });

      await WatchedMovie.findOneAndDelete({ userId, movieId });
      return res.status(200).json({ message: 'Movie removed from watched list' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('API error:', error);
    if (error.message.includes('token')) {
      return res.status(403).json({ error: error.message });
    }
    return res.status(500).json({ error: 'Server error' });
  }
}
