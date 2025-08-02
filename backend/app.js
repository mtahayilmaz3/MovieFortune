const express = require('express'); // Express.js'i içe aktar
const cors = require('cors'); // CORS modülü
const bcrypt = require('bcrypt'); // Şifreleme için
const helmet = require('helmet'); // Güvenlik başlıkları için
const jwt = require('jsonwebtoken'); // JWT için
require('dotenv').config(); // Environment variables yükle

// MongoDB bağlantısı ve modeller
const { connectMongoDB, User, Favorite, WatchedMovie } = require('./mongoDb');

const app = express(); // Express uygulaması oluştur

const SECRET_KEY = process.env.JWT_SECRET || 'your_secret_key'; // Environment'tan al
const fetch = require('node-fetch'); // Eğer daha önce eklemediyseniz

// MongoDB bağlantısını başlat
connectMongoDB().catch(console.error);

const fetchMovieDetailsFromTMDb = async (movieId) => {
    const apiKey = process.env.TMDB_API_KEY || 'd5b9d9c2863ac60e28150549e4ef3a13'; // Environment'tan al
    const url = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${apiKey}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Failed to fetch movie details from TMDb');
        }
        const data = await response.json();

        const genreIds = data.genres?.map((genre) => genre.id); // Eğer genres undefined ise null dönecek
        if (!genreIds || genreIds.length === 0) {
            console.error("Genre IDs not found for movie:", movieId);
        }

        return {
            title: data.title,
            release_year: data.release_date ? data.release_date.split('-')[0] : null,
            rating_average: data.vote_average || 0,
            runtime: data.runtime || 0,
            genre_ids: genreIds || [], // Eğer genres yoksa boş bir dizi döndür
        };
    } catch (error) {
        console.error('Error fetching movie details:', error.message);
        return null; // Eğer hata olursa null döndür
    }
};


// Middleware
app.use(cors({
    origin: '*', // Tüm kaynaklara izin ver (geliştirme ortamı için)
    methods: ['GET', 'POST', 'DELETE'], // GET, POST ve DELETE yöntemlerini kabul et
    allowedHeaders: ['Content-Type', 'Authorization'], // İzin verilen başlıklar
}));
app.use(express.json()); // JSON gövdesini işlemeyi aktif et

// Helmet ile CSP direktiflerini düzenle
app.use(helmet.contentSecurityPolicy({
    directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'", "http://localhost:5001"], // API çağrıları için izin ver
        imgSrc: ["'self'", "data:"],
        styleSrc: ["'self'", "'unsafe-inline'"],
    },
}));

// Basit bir test endpoint'i
app.get('/', (req, res) => {
    res.send('Express.js server running!');
});

// Middleware for JWT authentication
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" formatını kontrol et

    if (!token) {
        return res.status(403).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY); // Token'i doğrula
        req.user = decoded; // Kullanıcı bilgilerini request'e ekle
        next();
    } catch (err) {
        console.error('Invalid token:', err.message);
        res.status(403).json({ error: 'Invalid token.' });
    }
}

// Kullanıcı Kayıt Endpoint'i
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body; // Kullanıcıdan gelen veriler

    try {
        // Şifreyi güvenli hale getirmek için hashleyin
        const hashedPassword = await bcrypt.hash(password, 10);

        // MongoDB ile kullanıcı oluştur
        const newUser = new User({
            username: name,
            email: email,
            password: hashedPassword
        });

        await newUser.save();
        res.status(201).json({ message: 'User registered successfully!' }); // Kayıt başarılı
        
    } catch (error) {
        if (error.code === 11000) {
            // Duplicate key error (unique constraint)
            res.status(400).json({ error: 'Email already exists' });
        } else {
            console.error('Database error:', error);
            res.status(500).json({ error: 'Database error' });
        }
    }
});

// Kullanıcı Giriş Endpoint'i
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body; // Kullanıcıdan gelen veriler

    try {
        // MongoDB'de kullanıcı ara
        const user = await User.findOne({ email: email });
        
        if (!user) {
            res.status(401).json({ error: 'Invalid email or password' }); // Kullanıcı bulunamazsa
            return;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password); // Şifre doğrulama

        if (!isPasswordValid) {
            res.status(401).json({ error: 'Invalid email or password' }); // Şifre yanlışsa
            return;
        }

        // Kullanıcı için bir JWT token oluştur
        const token = jwt.sign({ id: user._id, name: user.username }, SECRET_KEY, { expiresIn: '7d' });

        res.json({
            message: 'Login successful',
            token, // Token'i döndür
            user: { id: user._id, name: user.username },
        }); // Giriş başarılı
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Favori Film Ekleme Endpoint'i
app.post('/api/favorites', authenticateToken, async (req, res) => {
    const { movie_id } = req.body; // movie_id kullanıcıdan alınıyor
    const userId = req.user.id;

    try {
        // TMDb API'den film detaylarını al
        const movieDetails = await fetchMovieDetailsFromTMDb(movie_id);
        if (!movieDetails) {
            return res.status(500).json({ error: 'Failed to fetch movie details from TMDb' });
        }

        // MongoDB'ye favori ekle
        const newFavorite = new Favorite({
            userId: userId,
            movieId: movie_id,
            title: movieDetails.title,
            releaseYear: movieDetails.release_year,
            ratingAverage: movieDetails.rating_average,
            posterPath: `https://image.tmdb.org/t/p/w500${movieDetails.poster_path || ''}`
        });

        await newFavorite.save();
        res.status(201).json({ message: 'Movie added to favorites!' });
        
    } catch (error) {
        if (error.code === 11000) {
            // Duplicate key error - movie already in favorites
            res.status(409).json({ error: 'Movie already in favorites' });
        } else {
            console.error('Error adding to favorites:', error.message);
            res.status(500).json({ error: 'Failed to add movie to favorites' });
        }
    }
});


// Kullanıcının Favori Filmlerini Listeleme Endpoint'i
app.get('/api/favorites', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        // MongoDB'den kullanıcının favorilerini al
        const favorites = await Favorite.find({ userId: userId });
        
        if (favorites.length === 0) {
            return res.json({ favorites: [] });
        }

        // TMDb'den güncel film detaylarını al
        const movieDetailsPromises = favorites.map(favorite =>
            fetch(`https://api.themoviedb.org/3/movie/${favorite.movieId}?api_key=${process.env.TMDB_API_KEY}`)
                .then((response) => response.json())
        );

        const movieDetails = await Promise.all(movieDetailsPromises);
        res.json({ favorites: movieDetails });
        
    } catch (error) {
        console.error('Error fetching favorites:', error);
        res.status(500).json({ error: 'Failed to fetch favorites' });
    }
});

app.get('/api/favorites/ids', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        const favorites = await Favorite.find({ userId: userId }, 'movieId');
        const favoriteIds = favorites.map(fav => fav.movieId);
        res.json({ favoriteIds });
    } catch (error) {
        console.error('Error fetching favorite IDs:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Favori Film Silme Endpoint'i
app.delete('/api/favorites', authenticateToken, async (req, res) => {
    const { movie_id } = req.body;
    const userId = req.user.id;

    try {
        await Favorite.deleteOne({ userId: userId, movieId: movie_id });
        res.json({ message: 'Movie removed from favorites!' });
    } catch (error) {
        console.error('Error deleting favorite:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Watchlist API Endpoint'leri

// 1. Filmi izlenmiş olarak ekleme
app.post('/api/watched', authenticateToken, async (req, res) => {
    const { movie_id } = req.body;
    const userId = req.user.id;

    try {
        // Zaten izlenmiş mi kontrol et
        const existingWatched = await WatchedMovie.findOne({ 
            userId: userId, 
            movieId: movie_id 
        });

        if (existingWatched) {
            // Zaten var ise tarihini güncelle
            existingWatched.addedAt = new Date();
            await existingWatched.save();
        } else {
            // Yeni kayıt oluştur
            await WatchedMovie.create({
                userId: userId,
                movieId: movie_id,
                addedAt: new Date()
            });
        }

        res.status(201).json({ message: 'Movie marked as watched!' });
    } catch (error) {
        console.error('Error adding to watched:', error);
        res.status(500).json({ error: 'Failed to add movie to watched list' });
    }
});




// Filmi izlenmiş listesinden kaldırma
app.delete('/api/watched/remove', authenticateToken, async (req, res) => {
    const { movie_id } = req.body;
    const userId = req.user.id;

    try {
        await WatchedMovie.deleteOne({ userId: userId, movieId: movie_id });
        res.json({ message: 'Movie unmarked as watched!' });
    } catch (error) {
        console.error('Error removing from watched movies:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Kullanıcının izlenmiş filmlerini listeleme
app.get('/api/watched', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        const watchedMovies = await WatchedMovie.find({ userId: userId }, 'movieId');
        const watchedIds = watchedMovies.map(movie => movie.movieId);
        res.json({ watchedIds });
    } catch (error) {
        console.error('Error fetching watched movies:', error);
        res.status(500).json({ error: 'Database error' });
    }
});


// Test için basit bir GET endpoint'i
app.get('/api/login', (req, res) => {
    res.send('Login endpoint sadece POST isteklerini kabul eder.');
});
app.get('/api/profile/watched-summary', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        // MongoDB'den izlenmiş filmleri al
        const watchedMovies = await WatchedMovie.find({ userId: userId });
        
        if (watchedMovies.length === 0) {
            return res.json({ totalTime: 0, monthlyData: {} });
        }

        // TMDb API'den film detaylarını al
        const movieDetailsPromises = watchedMovies.map(watched =>
            fetch(`https://api.themoviedb.org/3/movie/${watched.movieId}?api_key=${process.env.TMDB_API_KEY}`)
                .then(response => response.json())
                .catch(error => {
                    console.error(`Error fetching movie ${watched.movieId}:`, error);
                    return null;
                })
        );

        const movieDetails = await Promise.all(movieDetailsPromises);
        
        // Runtime'ları topla ve aylık verileri hazırla
        let totalTime = 0;
        const monthlyData = {};

        watchedMovies.forEach((watched, index) => {
            const movie = movieDetails[index];
            if (movie && movie.runtime) {
                totalTime += movie.runtime;
                
                const month = watched.addedAt.toISOString().substring(0, 7); // YYYY-MM format
                if (!monthlyData[month]) {
                    monthlyData[month] = 0;
                }
                monthlyData[month] += movie.runtime;
            }
        });

        res.json({ totalTime, monthlyData });
    } catch (error) {
        console.error('Error fetching watched summary:', error);
        res.status(500).json({ error: 'Database error while fetching watch summary' });
    }
});

app.get('/api/profile/favorite-genres', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        // MongoDB'den kullanıcının izlediği filmleri al
        const watchedMovies = await WatchedMovie.find({ userId: userId });
        
        if (watchedMovies.length === 0) {
            return res.json({ favoriteGenres: {} });
        }

        // TMDb API'den film detaylarını al ve janrları say
        const genreCounts = {};
        
        for (const watched of watchedMovies) {
            try {
                const response = await fetch(`https://api.themoviedb.org/3/movie/${watched.movieId}?api_key=${process.env.TMDB_API_KEY}`);
                const movieDetails = await response.json();
                
                if (movieDetails.genres) {
                    movieDetails.genres.forEach(genre => {
                        genreCounts[genre.name] = (genreCounts[genre.name] || 0) + 1;
                    });
                }
            } catch (error) {
                console.error(`Error fetching movie ${watched.movieId}:`, error);
            }
        }

        res.json({ favoriteGenres: genreCounts });
    } catch (error) {
        console.error('Error fetching favorite genres:', error);
        res.status(500).json({ error: 'Database error while fetching favorite genres' });
    }
});

app.get('/api/profile/recent-movies', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        // Son 10 izlenen filmi al (addedAt'e göre sıralı)
        const recentWatched = await WatchedMovie.find({ userId: userId })
            .sort({ addedAt: -1 })
            .limit(10);

        if (recentWatched.length === 0) {
            return res.json({ recentMovies: [] });
        }

        // TMDb API'den film detaylarını al
        const movieDetailsPromises = recentWatched.map(watched =>
            fetch(`https://api.themoviedb.org/3/movie/${watched.movieId}?api_key=${process.env.TMDB_API_KEY}`)
                .then(response => response.json())
                .catch(error => {
                    console.error(`Error fetching movie ${watched.movieId}:`, error);
                    return null;
                })
        );

        const movieDetails = await Promise.all(movieDetailsPromises);
        const recentMovies = movieDetails.filter(movie => movie !== null);

        res.json({ recentMovies });
    } catch (error) {
        console.error('Error fetching recent movies:', error);
        res.status(500).json({ error: 'Database error while fetching recent movies' });
    }
});
// Kullanıcı profil bilgileri
app.get('/api/profile-info', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        const user = await User.findById(userId, 'username email');
        
        if (user) {
            res.json({ 
                name: user.username, 
                email: user.email 
            });
        } else {
            res.status(404).json({ error: 'User not found' });
        }
    } catch (error) {
        console.error('Error fetching profile info:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Sunucuyu başlat
const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Vercel için export
module.exports = app;
