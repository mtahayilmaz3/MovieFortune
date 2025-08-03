import React from 'react';
import { useNavigate } from 'react-router-dom';
import './WatchedButton.css';

const WatchedButton = ({ movie, isWatched, onToggleWatched, position = 'bottom-left' }) => {
    const navigate = useNavigate();
    const isLoggedIn = !!localStorage.getItem('token');

    const handleChange = (e) => {
        if (!isLoggedIn) {
            navigate('/login');
            return;
        }

        const shouldBeWatched = e.target.checked;

        if (shouldBeWatched) {
            addToWatched();
        } else {
            removeFromWatched();
        }
    };

    const addToWatched = async () => {
        try {
            const response = await fetch('/api/watched', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    movieId: movie.id || movie.movie_id,
                    title: movie.title,
                    release_year: movie.release_date ? movie.release_date.split('-')[0] : null,
                    rating_average: movie.vote_average || null,
                }),
            });

            if (response.ok && onToggleWatched) {
                onToggleWatched(String(movie.id || movie.movie_id), true);
            }
        } catch (error) {
            console.error('Error adding to watched:', error);
        }
    };

    const removeFromWatched = async () => {
        const confirmRemoval = window.confirm('Are you sure you want to remove this movie from your watched list?');
        if (!confirmRemoval) return;

        try {
            const response = await fetch('/api/watched', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({ movieId: movie.id || movie.movie_id }),
            });

            if (response.ok && onToggleWatched) {
                onToggleWatched(String(movie.id || movie.movie_id), false);
            }
        } catch (error) {
            console.error('Error removing from watched:', error);
        }
    };

    return (
        <div className={`checkbox-wrapper-10 ${position} user-select-none`}>
            <input
                type="checkbox"
                id={`watched-checkbox-${movie.id || movie.movie_id}`}
                className={`tgl tgl-flip${isWatched ? ' added' : ''}`}
                checked={isWatched}
                onChange={handleChange}
            />
            <label
                htmlFor={`watched-checkbox-${movie.id || movie.movie_id}`}
                data-tg-on="Watched"
                data-tg-off="Not Watched"
                className="tgl-btn"
            ></label>
        </div>
    );
};

export default WatchedButton;
