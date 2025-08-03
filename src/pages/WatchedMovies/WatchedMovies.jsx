import React, { useEffect, useState } from 'react';
import MovieList from '../../components/MovieList/MovieList';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import BackButton from '../../components/BackButton/BackButton'; // BackButton bileşeni eklendi
import Pagination from '../../components/Pagination/Pagination';
import usePagination from '../../hooks/usePagination';
import './WatchedMovies.css';

const WatchedMovies = () => {
    const [watchedMovies, setWatchedMovies] = useState([]); // Film detayları
    const [watchedMovieIds, setWatchedMovieIds] = useState([]); // İzlenen film id'leri
    const [isLoading, setIsLoading] = useState(false);
    const itemsPerPage = 20; // Sayfa başına gösterilecek film sayısı

    // Pagination hook'unu kullan
    const {
        currentPage,
        visibleRange,
        handlePageChange,
        handleNextGroup,
        handlePrevGroup
    } = usePagination(1, { start: 1, end: 5 });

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
            const response = await fetch('/api/watched', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();
            if (response.ok) {
                // API sadece id dizisi döndürüyor, bu yüzden doğrudan map'leyeceğiz
                const movieIds = Array.isArray(data) ? data : (data.watchedIds || []);
                setWatchedMovieIds(movieIds);
                const movieDetailsPromises = movieIds.map((movieId) =>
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

    // Toplam sayfa sayısını hesapla
    const totalPages = Math.ceil(watchedMovies.length / itemsPerPage);

    // Şu anki sayfada gösterilecek filmleri hesapla
    const paginatedWatchedMovies = watchedMovies.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="app-bg-common watched-container container-fluid">
            <div className="row justify-content-center">
                <div className="col-12 text-center">
                    <h2 className="section-title display-3 display-md-2 display-lg-1 fw-bold text-warning mb-4">
                        My Watched Movies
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
                                movies={paginatedWatchedMovies}
                                watchedMovieIds={watchedMovieIds}
                            />
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                visibleRange={visibleRange}
                                onPageChange={handlePageChange}
                                onNextGroup={() => handleNextGroup(totalPages)}
                                onPrevGroup={handlePrevGroup}
                                itemsPerPage={itemsPerPage}
                                totalItems={watchedMovies.length}
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WatchedMovies;
