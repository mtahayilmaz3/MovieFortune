import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MovieList from '../../components/MovieList/MovieList';
import BackButton from '../../components/BackButton/BackButton'; // BackButton bileşeni import edildi
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import Pagination from '../../components/Pagination/Pagination';
import usePagination from '../../hooks/usePagination';
import './GenreMovies.css';

const GenreMovies = () => {
    const { id } = useParams(); // URL'den genre ID'sini almak için
    const [selectedGenreName, setSelectedGenreName] = useState(''); // Seçili türün adını tutan state
    const [movies, setMovies] = useState([]); // Filmleri tutan state
    const [totalPages, setTotalPages] = useState(1); // Toplam sayfa sayısını tutan state
    const [isLoading, setIsLoading] = useState(false); // Yüklenme durumunu tutan state
    const [genres, setGenres] = useState([]); // Tüm türleri tutan state
    const navigate = useNavigate(); // Geri yönlendirme yapmak için

    // Pagination hook'unu kullan
    const {
        currentPage,
        visibleRange,
        handlePageChange,
        handleNextGroup,
        handlePrevGroup,
        resetPagination
    } = usePagination(1, { start: 1, end: 5 });

    // Tür adı ve filmleri API'den çeken useEffect
    useEffect(() => {
        const fetchGenreNameAndMovies = async () => {
            setIsLoading(true); // Yükleme durumunu başlat
            try {
                // Türleri API'den çek
                const genreResponse = await fetch(
                    'https://api.themoviedb.org/3/genre/movie/list?api_key=d5b9d9c2863ac60e28150549e4ef3a13&language=en-US'
                );
                const genreData = await genreResponse.json();
                const genre = genreData.genres.find((g) => g.id === parseInt(id)); // ID ile eşleşen türü bul
                setSelectedGenreName(genre ? genre.name : 'Unknown Genre'); // Tür adını güncelle

                // Tür ID'sine göre filmleri API'den çek
                const movieResponse = await fetch(
                    `https://api.themoviedb.org/3/discover/movie?api_key=d5b9d9c2863ac60e28150549e4ef3a13&with_genres=${id}&sort_by=vote_average.desc&vote_count.gte=50&page=${currentPage}`
                );
                const movieData = await movieResponse.json();
                setMovies(movieData.results || []); // Filmleri state'e ekle
                setTotalPages(Math.min(99, movieData.total_pages)); // Toplam sayfa sayısını sınırla
                setGenres(genreData.genres || []); // Türleri güncelle
            } catch (error) {
                console.error('Error fetching genre or movies:', error);
            } finally {
                setIsLoading(false); // Yükleme durumu kapat
            }
        };

        fetchGenreNameAndMovies();
    }, [id, currentPage]); // Tür ID'si veya sayfa numarası değiştiğinde çalıştır

    // Tür değişikliği yapıldığında çalışır
    const handleGenreChange = (e) => {
        const genreId = e.target.value;
        if (genreId) {
            resetPagination(); // Sayfa ayarlarını sıfırla
            navigate(`/genre/${genreId}`); // Yeni türe yönlendir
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
        <div className="genre-movies">
            {/* Tür adı */}
            <h3 className="section-title">{selectedGenreName || 'Movies'}</h3>

            {/* Tür seçici */}
            <div className="filters">
                <select 
                    className="genre-select" 
                    onChange={handleSelectChange}
                    onFocus={handleSelectFocus}
                    onBlur={handleSelectBlur}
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
                // Yükleme durumu
                <div className="loading-container">
                    <LoadingSpinner />
                </div>
            ) : (
                <>
                    {/* Film listesi */}
                    <MovieList movies={movies} />
                    {/* Sayfalama kontrolü */}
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
