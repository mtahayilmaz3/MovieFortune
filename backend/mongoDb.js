const { MongoClient } = require('mongodb');
const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB Atlas connection
const connectMongoDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI;
        
        if (!mongoURI) {
            throw new Error('MONGODB_URI environment variable is not set');
        }

        // Mongoose bağlantısı (daha kolay kullanım için)
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('MongoDB Atlas bağlantısı başarılı!');
        return mongoose.connection;
    } catch (error) {
        console.error('MongoDB bağlantı hatası:', error);
        throw error;
    }
};

// User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

// Favorites Schema
const favoriteSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movieId: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
});

// Watched Movies Schema
const watchedMovieSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movieId: { type: Number, required: true },
    addedAt: { type: Date, default: Date.now }
});

// Unique indexes
favoriteSchema.index({ userId: 1, movieId: 1 }, { unique: true });
watchedMovieSchema.index({ userId: 1, movieId: 1 }, { unique: true });

// Models
const User = mongoose.model('User', userSchema);
const Favorite = mongoose.model('Favorite', favoriteSchema);
const WatchedMovie = mongoose.model('WatchedMovie', watchedMovieSchema);

module.exports = {
    connectMongoDB,
    User,
    Favorite,
    WatchedMovie
};
