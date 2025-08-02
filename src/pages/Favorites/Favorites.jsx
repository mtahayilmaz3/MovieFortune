import React, { useEffect, useState } from 'react';
import MovieList from '../../components/MovieList/MovieList';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import BackButton from '../../components/BackButton/BackButton';
import Pagination from '../../components/Pagination/Pagination';
import usePagination from '../../hooks/usePagination';

import './Favorites.css';

const Favorites = () => {
    const [favorites, setFavorites] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const itemsPerPage = 20;

    const {
        currentPage,
        visibleRange,
        handlePageChange,
        handleNextGroup,
        handlePrevGroup
    } = usePagination(1, { start: 1, end: 5 });

    // Favori filmleri API'den çeken fonksiyon
    const fetchFavorites = async () => {
        setIsLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please log in first.');
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/favorites', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            if (response.ok) {
                setFavorites(data); // backend direkt movieId arrayi döndüğü için
            } else {
                alert(data.error || 'Failed to fetch favorites.');
            }
        } catch (error) {
            console.error('Error fetching favorites:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Favoriden silme işlemi
    const handleRemoveFromFavorites = async (movieId) => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please log in first.');
            return;
        }

        try {
            const response = await fetch('/api/favorites', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ movieId: movieId }),
            });

            if (response.ok) {
                setFavorites((prevFavorites) =>
                    prevFavorites.filter((id) => id !== movieId)
                );
            } else {
                const data = await response.json();
                alert(data.error || 'Failed to remove from favorites.');
            }
        } catch (error) {
            console.error('Error removing from favorites:', error);
            alert('An error occurred. Please try again.');
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    const totalPages = Math.ceil(favorites.length / itemsPerPage);

    const paginatedFavorites = favorites.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="favorites-container container-fluid">
            <div className="row justify-content-center">
                <div className="col-12 text-center">
                    <h2 className="section-title display-3 display-md-2 display-lg-1 fw-bold text-warning mb-4">
                        My Favorites
                    </h2>
                </div>
            </div>

            <BackButton />

            <div className="row">
                <div className="col-12">
                    {isLoading ? (
                        <LoadingSpinner />
                    ) : (
                        <>
                            <MovieList
                                movies={paginatedFavorites}
                                onRemove={handleRemoveFromFavorites}
                                favorites={favorites}
                            />
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                visibleRange={visibleRange}
                                onPageChange={handlePageChange}
                                onNextGroup={() => handleNextGroup(totalPages)}
                                onPrevGroup={handlePrevGroup}
                                itemsPerPage={itemsPerPage}
                                totalItems={favorites.length}
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Favorites;
