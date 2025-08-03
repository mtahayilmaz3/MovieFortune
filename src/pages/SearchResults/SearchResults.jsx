import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import './SearchResults.css';
import MovieList from '../../components/MovieList/MovieList';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import Pagination from '../../components/Pagination/Pagination';
import BackButton from '../../components/BackButton/BackButton';
import usePagination from '../../hooks/usePagination';

const SearchResults = () => {
    const { query } = useParams(); // URL'deki arama sorgusunu alıyoruz
    const [movies, setMovies] = useState([]); // Filmleri tutan state
    const [isLoading, setIsLoading] = useState(false); // Yükleme durumu
    const [totalPages, setTotalPages] = useState(1); // Dinamik toplam sayfa sayısı

    // Pagination hook'unu kullan
    const {
        currentPage,
        visibleRange,
        handlePageChange,
        handleNextGroup,
        handlePrevGroup,
        resetPagination
    } = usePagination(1, { start: 1, end: 5 });

    // API'den filmleri almak için bir fonksiyon
    const fetchMovies = useCallback(async () => {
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
    }, [query, currentPage]);

    // `query` değiştiğinde pagination ve sayfa ayarlarını sıfırla
    useEffect(() => {
        resetPagination(); // Hook'tan gelen reset fonksiyonu
    }, [query, resetPagination]);

    // `query` veya `currentPage` değiştiğinde filmleri getir
    useEffect(() => {
        fetchMovies();
    }, [fetchMovies]);

    return (
        <div className="app-bg-common search-results">
            <BackButton />
            <h3 className="section-title">Search Results for "{query}"</h3>
            {isLoading ? (
                <LoadingSpinner />
            ) : (
                <>
                    <MovieList movies={movies} />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        visibleRange={visibleRange}
                        onPageChange={handlePageChange}
                        onNextGroup={() => handleNextGroup(totalPages)}
                        onPrevGroup={handlePrevGroup}
                    />
                </>
            )}
        </div>
    );
};

export default SearchResults;
