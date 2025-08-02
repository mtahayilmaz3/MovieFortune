const API_KEY = 'd5b9d9c2863ac60e28150549e4ef3a13';
const BASE_URL = 'https://api.themoviedb.org/3';

export const fetchMoviesByGenre = async (genreId, page = 1) => {
    const response = await fetch(
        `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&page=${page}`
    );
    return response.json();
};

export const fetchPopularMovies = async (page = 1) => {
    const response = await fetch(
        `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`
    );
    return response.json();
};

export const fetchMovieDetails = async (movieId) => {
    const response = await fetch(
        `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&append_to_response=credits`
    );
    return response.json();
};

const BACKEND_URL = process.env.NODE_ENV === 'production' 
    ? ''  // Vercel'de API routes aynı domain'de
    : 'http://localhost:5001';

export const login = async (email, password) => {
    const response = await fetch(`${BACKEND_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Login failed');
    }
    return data;
};

export const register = async (name, email, password) => {
    const response = await fetch(`${BACKEND_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
    }
    return data;
};

export const getFavorites = async (userId, token) => {
    const response = await fetch(`${BACKEND_URL}/api/favorites/${userId}`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` } // "Bearer" ekledik
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch favorites');
    }
    return data;
};

export const addFavorite = async (userId, movieId, token) => {
    const response = await fetch(`${BACKEND_URL}/api/favorites`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // "Bearer" ekledik
        },
        body: JSON.stringify({ user_id: userId, movie_id: movieId })
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Failed to add favorite');
    }
    return data;
};

export const deleteFavorite = async (userId, movieId, token) => {
    const response = await fetch(`${BACKEND_URL}/api/favorites`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // "Bearer" ekledik
        },
        body: JSON.stringify({ user_id: userId, movie_id: movieId })
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Failed to delete favorite');
    }
    return data;
};
