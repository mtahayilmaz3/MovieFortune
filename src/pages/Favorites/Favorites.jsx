import React, { useEffect, useState } from 'react';
import MovieList from '../../components/MovieList/MovieList';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import BackButton from '../../components/BackButton/BackButton';

import './Favorites.css';

const Favorites = () => {
    // Favori filmleri tutan state
    const [favorites, setFavorites] = useState([]);
    // Yüklenme durumunu tutan state
    const [isLoading, setIsLoading] = useState(false);
    // Şu anki sayfayı tutan state
    const [currentPage, setCurrentPage] = useState(1);
    // Görünen sayfa aralığını tutan state
    const [visibleRange, setVisibleRange] = useState({ start: 1, end: 9 });
    // Sayfa başına gösterilecek film sayısı
    const itemsPerPage = 20;

    // Favori filmleri API'den çeken fonksiyon
    const fetchFavorites = async () => {
        setIsLoading(true); // Yükleme başlatılır
        const token = localStorage.getItem('token'); // Token alınır
        if (!token) {
            alert('Please log in first.');
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:5001/api/favorites', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();
            if (response.ok) {
                setFavorites(data.favorites || []); // Favoriler state'e aktarılır
            } else {
                alert(data.error || 'Failed to fetch favorites.');
            }
        } catch (error) {
            console.error('Error fetching favorites:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setIsLoading(false); // Yükleme durumu kapatılır
        }
    };

    // Bir filmi favorilerden silen fonksiyon
    const handleRemoveFromFavorites = async (movieId) => {
        const token = localStorage.getItem('token'); // Token alınır
        if (!token) {
            alert('Please log in first.');
            return;
        }

        try {
            const response = await fetch('http://localhost:5001/api/favorites', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ movie_id: movieId }),
            });

            if (response.ok) {
                // Favoriler listesini günceller
                setFavorites((prevFavorites) =>
                    prevFavorites.filter((movie) => movie.movie_id !== movieId)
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

    // Sayfa yüklendiğinde favorileri çeken useEffect
    useEffect(() => {
        fetchFavorites();
    }, []);

    // Sayfa aralığını ileri taşıyan fonksiyon
    const handleNextGroup = () => {
        const newStart = Math.min(visibleRange.start + 9, Math.ceil(favorites.length / itemsPerPage) - 8);
        const newEnd = Math.min(newStart + 8, Math.ceil(favorites.length / itemsPerPage));
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    // Sayfa aralığını geri taşıyan fonksiyon
    const handlePrevGroup = () => {
        const newStart = Math.max(visibleRange.start - 9, 1);
        const newEnd = newStart + 8;
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    // Sayfa numaralarını oluşturan fonksiyon
    const renderPagination = () => {
        const pages = [];
        const totalPages = Math.ceil(favorites.length / itemsPerPage);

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

    // Şu anki sayfada gösterilecek filmleri hesaplar
    const paginatedFavorites = favorites.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="favorites-container">
            <BackButton /> {/* Geri butonu */}

            <h2 className="section-title">My Favorites</h2>
            {isLoading ? (
                // Yükleme durumu
                <LoadingSpinner />
            ) : (
                <>
                    {/* Film listesi */}
                    <MovieList
                        movies={paginatedFavorites}
                        onRemove={handleRemoveFromFavorites}
                        favorites={favorites}
                    />
                    {/* Sayfalama kontrolü */}
                    {favorites.length > itemsPerPage && (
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
                                disabled={visibleRange.end >= Math.ceil(favorites.length / itemsPerPage)}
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

export default Favorites;
