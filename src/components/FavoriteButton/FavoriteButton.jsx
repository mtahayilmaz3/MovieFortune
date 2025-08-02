import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './FavoriteButton.css';

const FavoriteButton = ({ movie, onFavoritesChange, position = 'default', isFavorite: isFavoriteProp }) => {
    const [isFavorite, setIsFavorite] = useState(!!isFavoriteProp);
    const navigate = useNavigate();
    const isLoggedIn = !!localStorage.getItem('token'); // Kullanıcının giriş durumu

    useEffect(() => {
        if (typeof isFavoriteProp === 'boolean') {
            setIsFavorite(isFavoriteProp);
        } else if (isLoggedIn) {
            const fetchFavoriteStatus = async () => {
                try {
                    const token = localStorage.getItem('token');
                    const response = await fetch('/api/favorites', {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const data = await response.json();
                    setIsFavorite(Array.isArray(data) && data.includes(movie.id || movie.movie_id));
                } catch (error) {
                    console.error('Error fetching favorite status:', error);
                }
            };
            fetchFavoriteStatus();
        }
    }, [isFavoriteProp, isLoggedIn, movie.id, movie.movie_id]);

    const handleAddToFavorites = async () => {
        if (isFavorite) return; // Zaten favorideyse tekrar ekleme
        try {
            const response = await fetch('/api/favorites', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    movieId: movie.id,
                    title: movie.title,
                    release_year: movie.release_date.split('-')[0],
                    rating_average: movie.vote_average,
                }),
            });

            if (response.ok) {
                setIsFavorite(true);
                if (onFavoritesChange) {
                    onFavoritesChange(movie.id || movie.movie_id, true);
                }
            } else {
                console.error('Failed to add to favorites.');
            }
        } catch (error) {
            console.error('Error adding to favorites:', error);
        }
    };

    const handleRemoveFromFavorites = async () => {
        const confirmRemoval = window.confirm('Are you sure you want to remove this movie from your favorites?');
        if (!confirmRemoval) return;

        try {
            const response = await fetch('/api/favorites', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({ movieId: movie.id }),
            });

            if (response.ok) {
                setIsFavorite(false);
                if (onFavoritesChange) {
                    onFavoritesChange(movie.id || movie.movie_id, false);
                }
            } else {
                console.error('Failed to remove from favorites.');
            }
        } catch (error) {
            console.error('Error removing from favorites:', error);
        }
    };

    const handleClick = () => {
        if (!isLoggedIn) {
            navigate('/login'); // Giriş yapılmadıysa login sayfasına yönlendir
        } else if (isFavorite) {
            handleRemoveFromFavorites();
        } else {
            handleAddToFavorites();
        }
    };

    return (
        <div className={`heart-container ${position} user-select-none`}>
            <input
                id={`favorite-checkbox-${movie.id}`}
                className={`checkbox${isFavorite ? ' added' : ''}`}
                type="checkbox"
                checked={isFavorite}
                onChange={() => {}}
                onClick={handleClick}
            />
            <div className="svg-container d-flex justify-content-center align-items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="svg-outline" viewBox="0 0 24 24">
                    <path d="M17.5,1.917a6.4,6.4,0,0,0-5.5,3.3,6.4,6.4,0,0,0-5.5-3.3A6.8,6.8,0,0,0,0,8.967c0,4.547,4.786,9.513,8.8,12.88a4.974,4.974,0,0,0,6.4,0C19.214,18.48,24,13.514,24,8.967A6.8,6.8,0,0,0,17.5,1.917Zm-3.585,18.4a2.973,2.973,0,0,1-3.83,0C4.947,16.006,2,11.87,2,8.967a4.8,4.8,0,0,1,4.5-5.05A4.8,4.8,0,0,1,11,8.967a1,1,0,0,0,2,0,4.8,4.8,0,0,1,4.5-5.05A4.8,4.8,0,0,1,22,8.967C22,11.87,19.053,16.006,13.915,20.313Z"></path>
                </svg>
                <svg xmlns="http://www.w3.org/2000/svg" className={`svg-filled ${isFavorite ? 'animate' : ''}`} viewBox="0 0 24 24">
                    <path d="M17.5,1.917a6.4,6.4,0,0,0-5.5,3.3,6.4,6.4,0,0,0-5.5-3.3A6.8,6.8,0,0,0,0,8.967c0,4.547,4.786,9.513,8.8,12.88a4.974,4.974,0,0,0,6.4,0C19.214,18.48,24,13.514,24,8.967A6.8,6.8,0,0,0,17.5,1.917Z"></path>
                </svg>
            </div>
        </div>
    );
};

export default FavoriteButton;