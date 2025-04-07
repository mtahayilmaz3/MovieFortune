import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './SearchResults.css';
import MovieList from '../../components/MovieList/MovieList';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';

const SearchResults = () => {
    const { query } = useParams(); // URL'deki arama sorgusunu alıyoruz
    const [movies, setMovies] = useState([]); // Filmleri tutan state
    const [currentPage, setCurrentPage] = useState(1); // Şu anki sayfa
    const [isLoading, setIsLoading] = useState(false); // Yükleme durumu
    const [visibleRange, setVisibleRange] = useState({ start: 1, end: 9 }); // Görünen sayfa aralığı
    const [totalPages, setTotalPages] = useState(1); // Dinamik toplam sayfa sayısı

    // API'den filmleri almak için bir fonksiyon
    const fetchMovies = async () => {
        setIsLoading(true); // Yükleme durumu başlasın
        try {
            const response = await fetch(
                `https://api.themoviedb.org/3/search/movie?api_key=d5b9d9c2863ac60e28150549e4ef3a13&query=${query}&page=${currentPage}`
            );
            const data = await response.json();

            setMovies(data.results || []); // Gelen filmleri state'e aktar
            // Toplam sayfayı hesapla ve 100 ile sınırlı tut
            setTotalPages(Math.min(100, Math.ceil((data.total_results || 0) / 20)));
        } catch (error) {
            console.error('Error fetching movies:', error);
        } finally {
            setIsLoading(false); // Yükleme durumu bitsin
        }
    };

    // `query` değiştiğinde pagination ve sayfa ayarlarını sıfırla
    useEffect(() => {
        setCurrentPage(1); // İlk sayfaya dön
        setVisibleRange({ start: 1, end: 9 }); // Sayfa aralığını sıfırla
    }, [query]);

    // `query` veya `currentPage` değiştiğinde filmleri getir
    useEffect(() => {
        fetchMovies();
    }, [query, currentPage]);

    // Sayfa aralığını ileri almak için
    const handleNextGroup = () => {
        const newStart = Math.min(visibleRange.start + 9, totalPages - 8);
        const newEnd = Math.min(newStart + 8, totalPages);
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    // Sayfa aralığını geri almak için
    const handlePrevGroup = () => {
        const newStart = Math.max(visibleRange.start - 9, 1);
        const newEnd = newStart + 8;
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    // Sayfa numaralarını oluşturmak için
    const renderPagination = () => {
        const pages = [];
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

    return (
        <div className="search-results">
            <h2>Search Results for "{query}"</h2>
            {isLoading ? (
                <LoadingSpinner />
            ) : (
                <>
                    <MovieList movies={movies} />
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
                            disabled={visibleRange.end >= totalPages}
                            className="pagination-nav"
                        >
                            Next
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default SearchResults;
