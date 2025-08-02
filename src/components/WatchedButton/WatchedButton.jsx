import React from 'react';
import './WatchedButton.css';

const WatchedButton = ({ movie, isWatched, onToggleWatched, position = 'bottom-left' }) => {
    const handleToggleWatched = async () => {
        const url = `/api/watched`;
        const method = isWatched ? 'DELETE' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    movieId: movie.id,
                    title: movie.title,
                    release_year: movie.release_date ? movie.release_date.split('-')[0] : null,
                    rating_average: movie.vote_average || null,
                }),
            });

            if (response.ok) {
                if (onToggleWatched) {
                    onToggleWatched(movie.id, !isWatched);
                }
            } else {
                console.error('Failed to update watched status.');
            }
        } catch (error) {
            console.error('Error updating watched status:', error);
        }
    };

    return (
        <div className={`checkbox-wrapper-10 ${position} user-select-none`}>
            <input
                type="checkbox"
                id={`watched-checkbox-${movie.id}`}
                className={`tgl tgl-flip${isWatched ? ' added' : ''}`}
                checked={isWatched}
                onChange={handleToggleWatched}
            />
            <label
                htmlFor={`watched-checkbox-${movie.id}`}
                data-tg-on="Watched"
                data-tg-off="Not Watched"
                className="tgl-btn"
            ></label>
        </div>
    );
};

export default WatchedButton;
