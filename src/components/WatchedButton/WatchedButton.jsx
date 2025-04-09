import React from 'react';
import './WatchedButton.css';

const WatchedButton = ({ movie, isWatched, onToggleWatched, position = 'bottom-left' }) => {
    const handleToggleWatched = async () => {
        const url = `http://localhost:5001/api/watched${isWatched ? '/remove' : ''}`;
        const method = isWatched ? 'DELETE' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    movie_id: movie.id,
                    title: movie.title,
                    release_year: movie.release_date ? movie.release_date.split('-')[0] : null,
                    rating_average: movie.vote_average || null,
                }),
            });

            if (response.ok) {
                onToggleWatched(movie.id, !isWatched);
            } else {
                console.error('Failed to update watched status.');
            }
        } catch (error) {
            console.error('Error updating watched status:', error);
        }
    };

    return (
        <div className={`watched-button-wrapper ${position}`}>
            <button
                className={`animated-btn ${isWatched ? 'watched' : ''}`}
                onClick={handleToggleWatched}
            >
                <span className="icon-wrapper">
                    {!isWatched ? (
                        <>
                            <span className="plus">+</span>
                            <span className="text">Add to WatchList</span>
                        </>
                    ) : (
                        <>
                            <span className="check">✓</span>
                            <span className="text">Added to WatchList!</span>
                        </>
                    )}
                </span>
            </button>
        </div>
    );
};

export default WatchedButton;