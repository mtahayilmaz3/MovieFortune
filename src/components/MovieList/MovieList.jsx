import React, { useEffect, useState } from 'react';
import './MovieList.css';
import WatchedButton from '.././WatchedButton/WatchedButton'; // WatchedButton komponenti içe aktarıldı
import FavoriteButton from '.././FavoriteButton/FavoriteButton'; // FavoriteButton komponenti içe aktarıldı


const MovieList = ({ movies, onRemove }) => {
    const [favoriteMovieIds, setFavoriteMovieIds] = useState([]);
    const [watchedMovieIds, setWatchedMovieIds] = useState([]);

    // Favori id'lerini backend'den çek
    const fetchFavorites = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const response = await fetch('/api/favorites', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            if (response.ok) setFavoriteMovieIds(data);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        }
    };

    // İzlenen id'leri backend'den çek
    const fetchWatched = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const response = await fetch('/api/watched', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            if (response.ok) setWatchedMovieIds(data);
        } catch (error) {
            console.error('Error fetching watched:', error);
        }
    };

    // Favori ekleme/çıkarma sonrası id listesini güncelleyen fonksiyon
    const handleFavoritesChange = async (movieId, newIsFavorite) => {
        setFavoriteMovieIds((prev) => {
            if (newIsFavorite) {
                return [...prev, movieId];
            } else {
                return prev.filter((id) => id !== movieId);
            }
        });
        fetchFavorites();
    };

    // İzlenen ekleme/çıkarma sonrası id listesini güncelleyen fonksiyon
    const handleWatchedChange = async (movieId, newIsWatched) => {
        setWatchedMovieIds((prev) => {
            if (newIsWatched) {
                return [...prev, movieId];
            } else {
                return prev.filter((id) => id !== movieId);
            }
        });
        fetchWatched();
    };

    useEffect(() => {
        fetchFavorites();
        fetchWatched();
    }, []);

    const listClass = movies.length < 4 ? 'few-results' : '';

    return (
        <div className="container px-4 py-4">
            <div className={`row g-4 justify-content-center ${listClass}`}>
                {movies.map((movie) => (
                    <div key={movie.id || movie.movie_id} className="col-xl-3 col-lg-3 col-md-4 col-sm-6 col-6">
                        <div className="movie-item">
                            <a href={`/movie/${movie.id || movie.movie_id}`}>
                                <img
                                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                                    alt={movie.title}
                                />
                                <div className="movie-hover-info p-2 p-md-3">
                                    <h3 className="h6 h-md-5 mb-1 movie-title">{movie.title}</h3>
                                    <p className="small mb-1 d-none d-sm-block">Rating: {movie.vote_average}</p>
                                    <p className="small mb-0 d-none d-sm-block">Release Date: {movie.release_date}</p>
                                    <div className="d-sm-none">
                                        <small className="d-block">⭐ {movie.vote_average}</small>
                                        <small>{movie.release_date?.split('-')[0]}</small>
                                    </div>
                                </div>
                            </a>
                            <FavoriteButton
                                movie={movie}
                                isFavorite={favoriteMovieIds && favoriteMovieIds.some(id => String(id) === String(movie.id || movie.movie_id))}
                                onFavoritesChange={handleFavoritesChange}
                                position="default"
                            />
                            <WatchedButton
                                movie={movie}
                                isWatched={watchedMovieIds && watchedMovieIds.includes(movie.id || movie.movie_id)}
                                onToggleWatched={handleWatchedChange}
                                position="bottom-left"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MovieList;
