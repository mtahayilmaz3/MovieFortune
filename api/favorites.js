const mongoose = require('mongoose');

// MongoDB Schemas
const favoriteSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movieId: { type: String, required: true }
});

favoriteSchema.index({ userId: 1, movieId: 1 }, { unique: true });

let Favorite;
try {
    Favorite = mongoose.model('Favorite');
} catch {
    Favorite = mongoose.model('Favorite', favoriteSchema);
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
            // Get user's favorites
            const favorites = await Favorite.find({ userId: user.userId });
            return res.status(200).json(favorites.map(f => f.movieId));
            
        } else if (req.method === 'POST') {
            // Add to favorites
            const { movieId } = req.body;
            
            if (!movieId) {
                return res.status(400).json({ error: 'Movie ID is required' });
            }
            
            const favorite = new Favorite({
                userId: user.userId,
                movieId: movieId
            });
            
            await favorite.save();
            return res.status(201).json({ message: 'Movie added to favorites' });
            
        } else if (req.method === 'DELETE') {
            // Remove from favorites
            const { movieId } = req.body;
            
            if (!movieId) {
                return res.status(400).json({ error: 'Movie ID is required' });
            }
            
            await Favorite.findOneAndDelete({ userId: user.userId, movieId: movieId });
            return res.status(200).json({ message: 'Movie removed from favorites' });
            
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
