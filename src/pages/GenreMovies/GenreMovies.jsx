import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MovieList from '../../components/MovieList/MovieList';
import BackButton from '../../components/BackButton/BackButton'; // BackButton bileşeni import edildi
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import './GenreMovies.css';

const GenreMovies = () => {
    const { id } = useParams(); // URL'den genre ID'sini almak için
    const [selectedGenreName, setSelectedGenreName] = useState(''); // Seçili türün adını tutan state
    const [movies, setMovies] = useState([]); // Filmleri tutan state
    const [currentPage, setCurrentPage] = useState(1); // Şu anki sayfa numarasını tutan state
    const [visibleRange, setVisibleRange] = useState({ start: 1, end: 9 }); // Sayfa numarası aralığı
    const [totalPages, setTotalPages] = useState(1); // Toplam sayfa sayısını tutan state
    const [isLoading, setIsLoading] = useState(false); // Yüklenme durumunu tutan state
    const [genres, setGenres] = useState([]); // Tüm türleri tutan state
    const navigate = useNavigate(); // Geri yönlendirme yapmak için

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
            setVisibleRange({ start: 1, end: 9 }); // Sayfa numarası aralığını sıfırla
            setCurrentPage(1); // İlk sayfaya dön
            navigate(`/genre/${genreId}`); // Yeni türe yönlendir
        }
    };

    // Sayfa aralığını ileri taşır
    const handleNextGroup = () => {
        const newStart = Math.min(visibleRange.start + 9, totalPages - 8);
        const newEnd = Math.min(newStart + 8, totalPages);
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    // Sayfa aralığını geri taşır
    const handlePrevGroup = () => {
        const newStart = Math.max(visibleRange.start - 9, 1);
        const newEnd = newStart + 8;
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    };

    // Sayfa numaralarını oluşturur
    const renderPagination = () => {
        const pages = [];
        for (let i = visibleRange.start; i <= Math.min(visibleRange.end, totalPages); i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => setCurrentPage(i)} // Tıklanan sayfaya geçiş yapar
                    className={currentPage === i ? 'active' : ''} // Aktif sayfa için özel stil
                >
                    {i}
                </button>
            );
        }
        return pages;
    };

    return (
        <div className="genre-movies">
            {/* Geri butonu */}
            <button className="back-button" onClick={() => navigate(-1)}>⬅ Back</button>

            {/* Tür adı */}
            <h3 className="section-title">{selectedGenreName || 'Movies'}</h3>

            {/* Tür seçici */}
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

            <BackButton navigate={navigate} /> {/* İkinci geri butonu */}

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
                    <div className="pagination-container">
                        <button
                            onClick={handlePrevGroup}
                            disabled={visibleRange.start === 1} // Önceki grubu devre dışı bırak
                            className="pagination-nav"
                        >
                            Prev
                        </button>
                        <div className="pagination">{renderPagination()}</div>
                        <button
                            onClick={handleNextGroup}
                            disabled={visibleRange.end >= totalPages} // Sonraki grubu devre dışı bırak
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

export default GenreMovies;
