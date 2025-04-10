const express = require('express'); // Express.js'i içe aktar
const cors = require('cors'); // CORS modülü
const bcrypt = require('bcrypt'); // Şifreleme için
const helmet = require('helmet'); // Güvenlik başlıkları için
const jwt = require('jsonwebtoken'); // JWT için
const db = require('./db'); // MySQL bağlantısını içe aktar

const app = express(); // Express uygulaması oluştur

const SECRET_KEY = 'your_secret_key'; // Güçlü bir secret key belirleyin
const fetch = require('node-fetch'); // Eğer daha önce eklemediyseniz

const fetchMovieDetailsFromTMDb = async (movieId) => {
    const apiKey = 'd5b9d9c2863ac60e28150549e4ef3a13'; // TMDb API anahtarınızı buraya yazın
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

// Movies API Endpoint
app.get('/api/movies', authenticateToken, (req, res) => {
    db.query('SELECT * FROM Movies', (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }
        res.json(results); // Filmleri JSON formatında döndür
    });
});

// Kullanıcı Kayıt Endpoint'i
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body; // Kullanıcıdan gelen veriler

    // Şifreyi güvenli hale getirmek için hashleyin
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = 'INSERT INTO Users (name, email, password) VALUES (?, ?, ?)';
    db.query(query, [name, email, hashedPassword], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                res.status(400).json({ error: 'Email already exists' }); // E-posta zaten varsa hata döndür
            } else {
                console.error('Database error:', err);
                res.status(500).json({ error: 'Database error' }); // Diğer hatalar
            }
            return;
        }
        res.status(201).json({ message: 'User registered successfully!' }); // Kayıt başarılı
    });
});

// Kullanıcı Giriş Endpoint'i
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body; // Kullanıcıdan gelen veriler

    const query = 'SELECT * FROM Users WHERE email = ?';
    db.query(query, [email], async (err, results) => {
        if (err || results.length === 0) {
            res.status(401).json({ error: 'Invalid email or password' }); // Kullanıcı bulunamazsa
            return;
        }

        const user = results[0];
        const isPasswordValid = await bcrypt.compare(password, user.password); // Şifre doğrulama

        if (!isPasswordValid) {
            res.status(401).json({ error: 'Invalid email or password' }); // Şifre yanlışsa
            return;
        }

        // Kullanıcı için bir JWT token oluştur
        const token = jwt.sign({ id: user.user_id, name: user.name }, SECRET_KEY, { expiresIn: '7d' });

        res.json({
            message: 'Login successful',
            token, // Token'i döndür
            user: { id: user.user_id, name: user.name },
        }); // Giriş başarılı
    });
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

        // Movies tablosuna ekle veya güncelle
        const movieQuery = `
            INSERT INTO Movies (movie_id, title, release_year, rating_average, runtime, genre_id)
            VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                     title = VALUES(title),
                     release_year = VALUES(release_year),
                     rating_average = VALUES(rating_average),
                     runtime = VALUES(runtime),
                     genre_id = VALUES(genre_id)
        `;

        await db.promise().query(movieQuery, [
            movie_id,
            movieDetails.title,
            movieDetails.release_year,
            movieDetails.rating_average,
            movieDetails.runtime,
            movieDetails.genre_id, // `genre_id` ekleniyor

        ]);

        // Favorilere ekle
        const favoritesQuery = `
            INSERT INTO Favorites (user_id, movie_id, added_at)
            VALUES (?, ?, NOW())
                ON DUPLICATE KEY UPDATE added_at = NOW()
        `;
        await db.promise().query(favoritesQuery, [userId, movie_id]);

        res.status(201).json({ message: 'Movie added to favorites and stored in Movies table!' });
    } catch (error) {
        console.error('Error adding to favorites:', error.message);
        res.status(500).json({ error: 'Failed to add movie to favorites' });
    }
});


// Kullanıcının Favori Filmlerini Listeleme Endpoint'i
app.get('/api/favorites', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    const favoritesQuery = `
        SELECT movie_id FROM Favorites WHERE user_id = ?
    `;

    db.query(favoritesQuery, [userId], async (err, results) => {
        if (err) {
            console.error('Error fetching favorites from database:', err);
            return res.status(500).json({ error: 'Database error' });
        }

        if (results.length === 0) {
            return res.json({ favorites: [] }); // Eğer favori yoksa boş liste döndür
        }

        try {
            const movieDetailsPromises = results.map(({ movie_id }) =>
                fetch(`https://api.themoviedb.org/3/movie/${movie_id}?api_key=d5b9d9c2863ac60e28150549e4ef3a13`)
                    .then((response) => response.json())
            );

            const movieDetails = await Promise.all(movieDetailsPromises);
            res.json({ favorites: movieDetails });
        } catch (apiError) {
            console.error('Error fetching movie details from TMDb API:', apiError);
            res.status(500).json({ error: 'Failed to fetch movie details' });
        }
    });
});
app.get('/api/favorites/ids', authenticateToken, (req, res) => {
    const userId = req.user.id;

    const query = 'SELECT movie_id FROM Favorites WHERE user_id = ?';
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Error fetching favorite movie IDs:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        const favoriteIds = results.map((row) => row.movie_id);
        res.json({ favoriteIds });
    });
});

// Favori Film Silme Endpoint'i
app.delete('/api/favorites', authenticateToken, (req, res) => {
    const { movie_id } = req.body;
    const userId = req.user.id;

    const query = 'DELETE FROM Favorites WHERE user_id = ? AND movie_id = ?';
    db.query(query, [userId, movie_id], (err) => {
        if (err) {
            console.error('Error deleting favorite:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }
        res.json({ message: 'Movie removed from favorites!' });
    });
});

// Watchlist API Endpoint'leri

// 1. Filmi izlenmiş olarak ekleme
app.post('/api/watched', authenticateToken, async (req, res) => {
    const { movie_id } = req.body; // movie_id kullanıcıdan alınıyor
    const userId = req.user.id;

    try {
        // TMDb API'den film detaylarını al
        const movieDetails = await fetchMovieDetailsFromTMDb(movie_id);
        if (!movieDetails) {
            return res.status(500).json({ error: 'Failed to fetch movie details from TMDb' });
        }

        if (!movieDetails.genre_ids || movieDetails.genre_ids.length === 0) {
            return res.status(500).json({ error: 'Genre IDs not found for the movie' });
        }

        // Movies tablosuna ekle veya güncelle
        const movieQuery = `
            INSERT INTO Movies (movie_id, title, release_year, rating_average, runtime, genre_id)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                title = VALUES(title),
                release_year = VALUES(release_year),
                rating_average = VALUES(rating_average),
                runtime = VALUES(runtime),
                genre_id = VALUES(genre_id)
        `;

        // İlk genre_id'yi alarak Movies tablosuna ekliyoruz
        await db.promise().query(movieQuery, [
            movie_id,
            movieDetails.title,
            movieDetails.release_year,
            movieDetails.rating_average,
            movieDetails.runtime,
            movieDetails.genre_ids[0], // İlk genre_id
        ]);

// WatchedMovies tablosuna ekle
        const watchedQuery = `
            INSERT INTO WatchedMovies  (user_id, movie_id, added_at)
            VALUES (?, ?, NOW())
            ON DUPLICATE KEY UPDATE added_at = NOW()
        `;
        await db.promise().query(watchedQuery, [userId, movie_id]);

        res.status(201).json({ message: 'Movie marked as watched and stored in Movies table!' });
    } catch (error) {
        console.error('Error adding to watchlist:', error.message);
        res.status(500).json({ error: 'Failed to add movie to watchlist' });
    }
});




// 2. Filmi izlenmiş listesinden kaldırma
app.delete('/api/watched/remove', authenticateToken, (req, res) => {
    const { movie_id } = req.body;
    const userId = req.user.id;

    const query = 'DELETE FROM WatchedMovies  WHERE user_id = ? AND movie_id = ?';
    db.query(query, [userId, movie_id], (err) => {
        if (err) {
            console.error('Error removing from watched movies:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'Movie unmarked as watched!' });
    });
});

// 3. Kullanıcının izlenmiş filmlerini listeleme
app.get('/api/watched', authenticateToken, (req, res) => {
    console.log("GET /api/watched çalıştı!");
    console.log("user_id:", req.user?.id);  // User ID'yi kontrol et

    const query = 'SELECT movie_id FROM WatchedMovies WHERE user_id = ?';
    console.log("SQL Query:", query);  // SQL sorgusunu kontrol et

    db.query(query, [req.user?.id], (err, results) => {
        if (err) {
            console.error("SQL HATASI:", err);  // SQL hatasını kontrol et
            return res.status(500).json({ error: 'Database error' });
        }

        console.log("WatchedMovies SQL sonuçları:", results);  // Sonuçları kontrol et

        const watchedIds = results.map((row) => row.movie_id); // Film ID'lerini al
        res.json({ watchedIds });  // Sonuçları JSON olarak gönder
    });
});


// Test için basit bir GET endpoint'i
app.get('/api/login', (req, res) => {
    res.send('Login endpoint sadece POST isteklerini kabul eder.');
});
app.get('/api/profile/watched-summary', authenticateToken, (req, res) => {
    const userId = req.user.id;

    // Toplam izleme süresi
    const totalTimeQuery = `
        SELECT SUM(m.runtime) AS totalTime
        FROM WatchedMovies  w
        JOIN Movies m ON w.movie_id = m.movie_id
        WHERE w.user_id = ?
    `;

    // Aylık izleme verisi
    const monthlyDataQuery = `
        SELECT DATE_FORMAT(w.added_at, '%Y-%m') AS month, SUM(m.runtime) AS totalTime
        FROM WatchedMovies  w
        JOIN Movies m ON w.movie_id = m.movie_id
        WHERE w.user_id = ?
        GROUP BY DATE_FORMAT(w.added_at, '%Y-%m')
        ORDER BY month
    `;

    db.query(totalTimeQuery, [userId], (totalErr, totalResults) => {
        if (totalErr) {
            console.error('Error fetching total watch time:', totalErr);
            return res.status(500).json({ error: 'Database error while fetching total watch time' });
        }

        const totalTime = totalResults[0]?.totalTime || 0;

        db.query(monthlyDataQuery, [userId], (monthlyErr, monthlyResults) => {
            if (monthlyErr) {
                console.error('Error fetching monthly watch data:', monthlyErr);
                return res.status(500).json({ error: 'Database error while fetching monthly watch data' });
            }

            const monthlyData = {};
            monthlyResults.forEach((row) => {
                monthlyData[row.month] = row.totalTime;
            });

            res.json({ totalTime, monthlyData });
        });
    });
});

app.get('/api/profile/favorite-genres', authenticateToken, (req, res) => {
    const userId = req.user.id;

    const favoriteGenresQuery = `
        SELECT g.name AS genre, COUNT(*) AS count
        FROM WatchedMovies  w
        JOIN Movies m ON w.movie_id = m.movie_id
        JOIN Genres g ON m.genre_id = g.genre_id
        WHERE w.user_id = ?
        GROUP BY g.name
        ORDER BY count DESC
    `;

    db.query(favoriteGenresQuery, [userId], (err, results) => {
        if (err) {
            console.error('Error fetching favorite genres:', err);
            return res.status(500).json({ error: 'Database error while fetching favorite genres' });
        }

        const favoriteGenres = {};
        results.forEach((row) => {
            favoriteGenres[row.genre] = row.count;
        });

        res.json({ favoriteGenres });
    });
});

app.get('/api/profile/recent-movies', authenticateToken, (req, res) => {
    const userId = req.user.id;

    const recentMoviesQuery = `
        SELECT m.movie_id, m.title, m.runtime, m.rating_average, m.release_year, m.poster_path
        FROM WatchedMovies  w
        JOIN Movies m ON w.movie_id = m.movie_id
        WHERE w.user_id = ?
        ORDER BY w.added_at DESC
        LIMIT 10
    `;

    db.query(recentMoviesQuery, [userId], (err, results) => {
        if (err) {
            console.error('Error fetching recent movies:', err);
            return res.status(500).json({ error: 'Database error while fetching recent movies' });
        }

        res.json({ recentMovies: results });
    });
});
//kullanıcı ad soyad-mail tutma
app.get('/api/profile-info', authenticateToken, (req, res) => {
    const userId = req.user.id; // Token'dan gelen kullanıcı ID

    const query = 'SELECT name, email FROM Users WHERE user_id = ?';
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Error fetching profile info:', err);
            return res.status(500).json({ error: 'Database error' });
        }

        if (results.length > 0) {
            const { name, email } = results[0];
            res.json({ name, email });
        } else {
            res.status(404).json({ error: 'User not found' });
        }
    });
});

// Sunucuyu başlat
const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
