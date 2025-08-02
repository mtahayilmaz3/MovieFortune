const mongoose = require('mongoose');

// MongoDB Schemas
const watchedMovieSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movieId: { type: String, required: true }
});

watchedMovieSchema.index({ userId: 1, movieId: 1 }, { unique: true });

let WatchedMovie;
try {
    WatchedMovie = mongoose.model('WatchedMovie');
} catch {
    WatchedMovie = mongoose.model('WatchedMovie', watchedMovieSchema);
}

// MongoDB connection
async function connectMongoDB() {
    if (mongoose.connection.readyState >= 1) return;
    
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        throw error;
    }
}

// JWT verification
function verifyToken(authHeader) {
    const jwt = require('jsonwebtoken');
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        throw new Error('Access denied. No token provided.');
    }
    
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        throw new Error('Invalid token.');
    }
}

export default async function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        await connectMongoDB();
        
        // Verify JWT token
        const user = verifyToken(req.headers.authorization);
        
        if (req.method === 'GET') {
            // Get user's watched movies
            const watchedMovies = await WatchedMovie.find({ userId: user.userId });
            return res.status(200).json(watchedMovies.map(w => w.movieId));
            
        } else if (req.method === 'POST') {
            // Add to watched
            const { movieId } = req.body;
            
            if (!movieId) {
                return res.status(400).json({ error: 'Movie ID is required' });
            }
            
            const watchedMovie = new WatchedMovie({
                userId: user.userId,
                movieId: movieId
            });
            
            await watchedMovie.save();
            return res.status(201).json({ message: 'Movie added to watched list' });
            
        } else if (req.method === 'DELETE') {
            // Remove from watched
            const { movieId } = req.body;
            
            if (!movieId) {
                return res.status(400).json({ error: 'Movie ID is required' });
            }
            
            await WatchedMovie.findOneAndDelete({ userId: user.userId, movieId: movieId });
            return res.status(200).json({ message: 'Movie removed from watched list' });
            
        } else {
            return res.status(405).json({ error: 'Method not allowed' });
        }
        
    } catch (error) {
        console.error('API error:', error);
        if (error.message.includes('token')) {
            return res.status(403).json({ error: error.message });
        }
        return res.status(500).json({ error: 'Server error' });
    }
}
