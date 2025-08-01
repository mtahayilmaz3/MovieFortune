import React, { useEffect, useState } from 'react';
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
    const navigate = useNavigate();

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
    }, []);

    const fetchPopularMovies = async () => {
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
    };

    useEffect(() => {
        fetchPopularMovies();
    }, [currentPage]);

    const handleGenreChange = (e) => {
        const genreId = e.target.value;
        if (genreId) {
            navigate(`/genre/${genreId}`);
        }
    };

    return (
        <div className="popular-movies">
            <button className="back-button" onClick={() => navigate(-1)}>⬅ Back</button>
            <h2 className="section-title">Popular Movies</h2>
            <div className="filters">
                <select className="genre-select" onChange={handleGenreChange}>
                    <option value="">Select Genre</option>
                    {genres.map((genre) => (
                        <option key={genre.id} value={genre.id}>
                            {genre.name}
                        </option>
                    ))}
                </select>
            </div>

            <BackButton navigate={navigate} /> {/* navigate prop olarak verildi */}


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

export default PopularMovies;
