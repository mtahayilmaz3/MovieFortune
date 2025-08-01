import React, { useEffect, useState } from 'react';
import './MovieList.css';
import WatchedButton from '.././WatchedButton/WatchedButton'; // WatchedButton komponenti içe aktarıldı
import FavoriteButton from '.././FavoriteButton/FavoriteButton'; // FavoriteButton komponenti içe aktarıldı

const MovieList = ({ movies, onRemove }) => {
    const [favoriteMovieIds, setFavoriteMovieIds] = useState([]);
    const [watchedMovieIds, setWatchedMovieIds] = useState([]);

    useEffect(() => {
        const fetchFavoriteIds = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:5001/api/favorites/ids', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await response.json();
                setFavoriteMovieIds(data.favoriteIds || []);
            } catch (error) {
                console.error('Error fetching favorite IDs:', error);
            }
        };

        const fetchWatchedIds = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:5001/api/watched', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await response.json();
                setWatchedMovieIds(data.watchedIds || []);
            } catch (error) {
                console.error('Error fetching watched IDs:', error);
            }
        };

        fetchFavoriteIds();
        fetchWatchedIds();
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
                                isFavorite={favoriteMovieIds.includes(movie.id || movie.movie_id)}
                                onFavoritesChange={(movieId, newIsFavorite) => {
                                    setFavoriteMovieIds((prevIds) =>
                                        newIsFavorite
                                            ? [...prevIds, movieId]
                                            : prevIds.filter((id) => id !== movieId)
                                    );
                                }}
                                position="default"
                            />
                            <WatchedButton
                                movie={movie}
                                isWatched={watchedMovieIds.includes(movie.id || movie.movie_id)}
                                onToggleWatched={(movieId, newIsWatched) => {
                                    setWatchedMovieIds((prevIds) =>
                                        newIsWatched
                                            ? [...prevIds, movieId]
                                            : prevIds.filter((id) => id !== movieId)
                                    );
                                }}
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
