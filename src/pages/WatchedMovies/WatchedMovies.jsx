import React, { useEffect, useState } from 'react';
import MovieList from '../../components/MovieList/MovieList';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import BackButton from '../../components/BackButton/BackButton'; // BackButton bileşeni eklendi
import './WatchedMovies.css';

const WatchedMovies = () => {
    const [watchedMovies, setWatchedMovies] = useState([]); // Film detayları
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1); // Şu anki sayfa
    const [visibleRange, setVisibleRange] = useState({ start: 1, end: 9 }); // Görünen sayfa aralığı
    const itemsPerPage = 20; // Sayfa başına gösterilecek film sayısı

    // Watched Movies API'den çekiyoruz
    const fetchWatchedMovies = async () => {
        setIsLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please log in first.');
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:5001/api/watched', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();
            if (response.ok) {
                // Her `movie_id` için TMDb API'den detayları çekiyoruz
                const movieDetailsPromises = data.watchedIds.map((movieId) =>
                    fetch(
                        `https://api.themoviedb.org/3/movie/${movieId}?api_key=d5b9d9c2863ac60e28150549e4ef3a13`
                    ).then((res) => res.json())
                );

                const movieDetails = await Promise.all(movieDetailsPromises);
                setWatchedMovies(movieDetails);
            } else {
                alert(data.error || 'Failed to fetch watched movies.');
            }
        } catch (error) {
            console.error('Error fetching watched movies:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchWatchedMovies();
    }, []);

    const handleNextGroup = () => {
        const newStart = Math.min(
            visibleRange.start + 9,
            Math.ceil(watchedMovies.length / itemsPerPage) - 8
        );
        const newEnd = Math.min(newStart + 8, Math.ceil(watchedMovies.length / itemsPerPage));
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    const handlePrevGroup = () => {
        const newStart = Math.max(visibleRange.start - 9, 1);
        const newEnd = newStart + 8;
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    const renderPagination = () => {
        const pages = [];
        const totalPages = Math.ceil(watchedMovies.length / itemsPerPage);

        for (let i = visibleRange.start; i <= Math.min(visibleRange.end, totalPages); i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => setCurrentPage(i)}
                    className={currentPage === i ? 'active' : ''}
                >
                    {i}
                </button>
            );
        }
        return pages;
    };

    const paginatedWatchedMovies = watchedMovies.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="watched-container">
            <BackButton /> {/* BackButton çağrıldı */}

            <h2 className="section-title">My Watched Movies</h2>
            {isLoading ? (
                <LoadingSpinner />
            ) : (
                <>
                    <MovieList movies={paginatedWatchedMovies} />
                    {watchedMovies.length > itemsPerPage && (
                        <div className="pagination-container">
                            <button
                                onClick={handlePrevGroup}
                                disabled={visibleRange.start === 1}
                                className="pagination-nav"
                            >
                                Prev
                            </button>
                            <div className="pagination">{renderPagination()}</div>
                            <button
                                onClick={handleNextGroup}
                                disabled={visibleRange.end >= Math.ceil(watchedMovies.length / itemsPerPage)}
                                className="pagination-nav"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default WatchedMovies;
