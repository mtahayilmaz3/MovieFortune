import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MovieList from '../../components/MovieList/MovieList';
import BackButton from '../../components/BackButton/BackButton';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import Pagination from '../../components/Pagination/Pagination';
import usePagination from '../../hooks/usePagination';
import './GenreMovies.css';

const GenreMovies = () => {
    const { id } = useParams();
    const [selectedGenreName, setSelectedGenreName] = useState('');
    const [movies, setMovies] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [genres, setGenres] = useState([]);
    const navigate = useNavigate();

    const {
        currentPage,
        visibleRange,
        handlePageChange,
        handleNextGroup,
        handlePrevGroup,
        resetPagination
    } = usePagination(1, { start: 1, end: 5 });

    const API_KEY = 'd5b9d9c2863ac60e28150549e4ef3a13';

    useEffect(() => {
        const fetchGenreAndMovies = async () => {
            setIsLoading(true);
            try {
                // Fetch genres once and cache in state
                let genreList = genres;
                if (genres.length === 0) {
                    const genreRes = await fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=en-US`);
                    const genreData = await genreRes.json();
                    genreList = genreData.genres || [];
                    setGenres(genreList);
                }

                const genre = genreList.find((g) => g.id === parseInt(id));
                setSelectedGenreName(genre ? genre.name : 'Unknown Genre');

                const movieRes = await fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&with_genres=${id}&sort_by=vote_average.desc&vote_count.gte=50&page=${currentPage}`);
                const movieData = await movieRes.json();

                setMovies(movieData.results || []);
                setTotalPages(Math.min(99, movieData.total_pages));
            } catch (err) {
                console.error('API error:', err);
            } finally {
                setIsLoading(false);
            }
        };

        if (id) fetchGenreAndMovies();
    }, [id, currentPage]);

    const handleGenreChange = (e) => {
        const genreId = e.target.value;
        if (genreId) {
            resetPagination();
            navigate(`/genre/${genreId}`);
        }
    };

    const isMobile = () => {
        return window.innerWidth <= 575 ||
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    };

    const handleSelectFocus = (e) => {
        if (isMobile()) {
            e.target.style.fontSize = '16px';
            e.target.style.position = 'relative';
            e.target.style.zIndex = '9999';
        }
    };

    const handleSelectBlur = (e) => {
        if (isMobile()) {
            setTimeout(() => {
                e.target.style.fontSize = '';
                e.target.style.zIndex = '';
            }, 100);
        }
    };

    const handleSelectChange = (e) => {
        handleGenreChange(e);
        if (isMobile()) {
            setTimeout(() => {
                e.target.blur();
            }, 50);
        }
    };

    return (
        <div className="genre-movies">
            <h3 className="section-title">{selectedGenreName || 'Movies'}</h3>

            <div className="filters">
                <select
                    className="genre-select"
                    onChange={handleSelectChange}
                    onFocus={handleSelectFocus}
                    onBlur={handleSelectBlur}
                    value={id}
                >
                    <option value="">Select Genre</option>
                    {genres.map((genre) => (
                        <option key={genre.id} value={genre.id}>
                            {genre.name}
                        </option>
                    ))}
                </select>
            </div>

            <BackButton />

            {isLoading ? (
                <div className="loading-container">
                    <LoadingSpinner />
                </div>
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

export default GenreMovies;
