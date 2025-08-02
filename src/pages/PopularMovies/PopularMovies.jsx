import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import MovieList from '../../components/MovieList/MovieList';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import Pagination from '../../components/Pagination/Pagination';
import usePagination from '../../hooks/usePagination';
import './PopularMovies.css';
import BackButton from "../../components/BackButton/BackButton";

const PopularMovies = () => {
    const [movies, setMovies] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(1);
    const [genres, setGenres] = useState([]);
    const [favoriteIds, setFavoriteIds] = useState([]);
    const navigate = useNavigate();
    // Favori id'lerini backend'den çek
    const fetchFavorites = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const response = await fetch('/api/favorites', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            if (response.ok) setFavoriteIds(data);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        }
    };

    // Favori ekleme/çıkarma sonrası id listesini güncelleyen fonksiyon
    const handleFavoritesChange = async (movieId, newIsFavorite) => {
        setFavoriteIds((prev) => {
            if (newIsFavorite) {
                return [...prev, movieId];
            } else {
                return prev.filter((id) => id !== movieId);
            }
        });
        await fetchFavorites();
    };

    // Pagination hook'unu kullan
    const {
        currentPage,
        visibleRange,
        handlePageChange,
        handleNextGroup,
        handlePrevGroup
    } = usePagination(1, { start: 1, end: 5 });

    useEffect(() => {
        const fetchGenres = async () => {
            try {
                const response = await fetch(
                    'https://api.themoviedb.org/3/genre/movie/list?api_key=d5b9d9c2863ac60e28150549e4ef3a13&language=en-US'
                );
                const data = await response.json();
                setGenres(data.genres || []);
            } catch (error) {
                console.error('Error fetching genres:', error);
            }
        };
        fetchGenres();
        fetchFavorites();
    }, []);

    const fetchPopularMovies = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(
                `https://api.themoviedb.org/3/movie/popular?api_key=d5b9d9c2863ac60e28150549e4ef3a13&page=${currentPage}`
            );
            const data = await response.json();
            setMovies(data.results || []);
            setTotalPages(Math.min(data.total_pages, 99)); // Maksimum 50 sayfa
        } catch (error) {
            console.error('Error fetching popular movies:', error);
        } finally {
            setIsLoading(false);
        }
    }, [currentPage]);

    useEffect(() => {
        fetchPopularMovies();
    }, [fetchPopularMovies]);

    const handleGenreChange = (e) => {
        const genreId = e.target.value;
        if (genreId) {
            navigate(`/genre/${genreId}`);
        }
    };

    // Balanced mobile select handling - works and doesn't shift
    const isMobile = () => {
        return window.innerWidth <= 575 || 
               /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    };

    const handleSelectFocus = (e) => {
        if (isMobile()) {
            // Prevent zoom on iOS
            e.target.style.fontSize = '16px';
            // Stabilize position without breaking functionality
            e.target.style.position = 'relative';
            e.target.style.zIndex = '9999';
        }
    };

    const handleSelectBlur = (e) => {
        if (isMobile()) {
            // Clean up after selection
            setTimeout(() => {
                e.target.style.fontSize = '';
                e.target.style.zIndex = '';
            }, 100);
        }
    };

    const handleSelectChange = (e) => {
        // Call the original genre change handler
        handleGenreChange(e);
        
        // Quick cleanup after selection
        if (isMobile()) {
            setTimeout(() => {
                e.target.blur();
            }, 50);
        }
    };

    return (
        <div className="popular-movies container-fluid">
            <div className="row justify-content-center">
                <div className="col-12 text-center">
                    <h2 className="section-title display-3 display-md-2 display-lg-1 fw-bold text-warning mb-4">
                        Popular Movies
                    </h2>
                </div>
            </div>
            
            <div className="row justify-content-center mb-4">
                <div className="col-10 col-sm-8 col-md-6 col-lg-4 col-xl-3">
                    <div className="filters">
                        <select 
                            className="form-select genre-select shadow-sm" 
                            onChange={handleSelectChange}
                            onFocus={handleSelectFocus}
                            onBlur={handleSelectBlur}
                            size="1"
                        >
                            <option value="">Select Genre</option>
                            {genres.map((genre) => (
                                <option key={genre.id} value={genre.id}>
                                    {genre.name}
                                </option>
                            ))}
                        </select>
                    </div>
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
                                movies={movies}
                                favoriteMovieIds={favoriteIds}
                                onFavoritesChange={handleFavoritesChange}
                            />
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
            </div>
        </div>
    );
};

export default PopularMovies;
