import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // Parametre ve yönlendirme için import
import './MovieDetailsPage.css';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import BackButton from '../../components/BackButton/BackButton'; // Geri butonu bileşeni
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton'; // Favorilere ekleme bileşeni
import WatchedButton from '../../components/WatchedButton/WatchedButton'; // İzlenme durumu bileşeni

const MovieDetailsPage = () => {
    const { id } = useParams(); // URL'den film ID'sini alır
    const navigate = useNavigate(); // Sayfa yönlendirme için hook
    const [movie, setMovie] = useState(null); // Film detaylarını saklamak için state
    const [error, setError] = useState(null); // Hata mesajını saklamak için state
    const [isWatched, setIsWatched] = useState(false); // İzlenme durumunu saklamak için state

    useEffect(() => {
        // Film detaylarını ve izlenme durumunu getiren fonksiyon
        const fetchMovieDetails = async () => {
            try {
                const response = await fetch(
                    `https://api.themoviedb.org/3/movie/${id}?api_key=d5b9d9c2863ac60e28150549e4ef3a13&append_to_response=credits,videos`
                );
                if (!response.ok) {
                    throw new Error(`Error fetching movie details: ${response.status}`);
                }
                const data = await response.json();
                setMovie(data); // Film detaylarını state'e aktar
                
                // Preload background images for better performance
                if (data.backdrop_path) {
                    const baseUrl = 'https://image.tmdb.org/t/p/';
                    const imagesToPreload = [
                        `${baseUrl}w780${data.backdrop_path}`,
                        `${baseUrl}w1280${data.backdrop_path}`,
                        `${baseUrl}original${data.backdrop_path}`
                    ];
                    
                    imagesToPreload.forEach(imageUrl => {
                        const img = new Image();
                        img.src = imageUrl;
                    });
                }
            } catch (err) {
                setError('Failed to fetch movie details. Please try again later.');
                console.error('Error:', err);
            }
        };

        // İzlenme durumunu backend'den getiren fonksiyon
        const fetchWatchedStatus = async () => {
            try {
                const token = localStorage.getItem('token'); // Token kontrolü
                const response = await fetch('http://localhost:5001/api/watched', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await response.json();

                // Film izlenmiş mi kontrol et
                setIsWatched(data.watchedIds?.includes(parseInt(id)));
            } catch (error) {
                console.error('Error fetching watched status:', error);
            }
        };

        fetchMovieDetails(); // Film detaylarını getir
        fetchWatchedStatus(); // İzlenme durumunu getir
    }, [id]); // ID değiştiğinde yeniden çalışır

    // Hata durumu varsa hata mesajını göster
    if (error) {
        return <p className="error-message">{error}</p>;
    }

    // Film yükleniyorsa spinner göster
    if (!movie) {
        return (
            <div className="loading-container">
                <LoadingSpinner />
                <p className="loading-message">Loading movie details...</p>
            </div>
        );
    }

    // Film detaylarını parçalama yöntemiyle al
    const { title, poster_path, backdrop_path, release_date, overview, vote_average, credits, videos, genres, runtime, tagline } = movie;

    const director = credits?.crew?.find(member => member.job === 'Director'); // Yönetmeni bul
    const cast = credits?.cast?.slice(0, 8) || []; // İlk 8 oyuncuyu al
    const trailer = videos?.results?.find(video => video.type === 'Trailer'); // İlk fragmanı al

    // Responsive background images
    const getResponsiveBackgroundImage = () => {
        if (!backdrop_path) {
            // Fallback: use poster image if backdrop is not available
            const fallbackImage = poster_path 
                ? `https://image.tmdb.org/t/p/original${poster_path}`
                : '/images/background.jpg'; // Default background
            
            return {
                mobile: fallbackImage,
                tablet: fallbackImage,
                desktop: fallbackImage
            };
        }
        
        // Base URL for TMDB images
        const baseUrl = 'https://image.tmdb.org/t/p/';
        
        // Different sizes for different devices
        const mobileImage = `${baseUrl}w780${backdrop_path}`;
        const tabletImage = `${baseUrl}w1280${backdrop_path}`;
        const desktopImage = `${baseUrl}original${backdrop_path}`;
        
        return {
            mobile: mobileImage,
            tablet: tabletImage,
            desktop: desktopImage
        };
    };

    const backgroundImages = getResponsiveBackgroundImage();

    return (
        <div
            className="movie-details"
            style={{
                '--mobile-bg': `url(${backgroundImages.mobile})`,
                '--tablet-bg': `url(${backgroundImages.tablet})`,
                '--desktop-bg': `url(${backgroundImages.desktop})`,
                backgroundImage: `url(${backgroundImages.desktop})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundBlendMode: 'darken',
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
            }}
        >
            {/* Mobil için ekstra overlay */}
            <div className="mobile-overlay d-md-none"></div>
            {/* Geri butonu */}
            <BackButton navigate={navigate} />
            <div className="container-fluid">
                <div className="row movie-details-content justify-content-center">
                    <div className="col-12 col-md-4 col-lg-3 movie-poster-wrapper">
                        <div className="movie-poster">
                            {/* Film afişi */}
                            <img 
                                src={`https://image.tmdb.org/t/p/w500${poster_path}`} 
                                alt={title} 
                                className="img-fluid"
                            />
                            {trailer && (
                                <a
                                    href={`https://www.youtube.com/watch?v=${trailer.key}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="trailer-link"
                                >
                                    Play Trailer
                                </a>
                            )}
                            {/* Action Buttons - Only visible on mobile */}
                            <div className="action-buttons-container d-md-none">
                                <WatchedButton
                                    movie={movie}
                                    isWatched={isWatched}
                                    onToggleWatched={(movieId, newIsWatched) => setIsWatched(newIsWatched)}
                                    position="inline"
                                />
                                <FavoriteButton
                                    movie={movie}
                                    isFavorite={false}
                                    onFavoritesChange={() => console.log('Favorite status changed')}
                                    position="inline"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-8 col-lg-9 movie-info">
                        {/* Action Buttons - Only visible on tablet and desktop */}
                        <div className="d-none d-md-block">
                            <WatchedButton
                                movie={movie}
                                isWatched={isWatched}
                                onToggleWatched={(movieId, newIsWatched) => setIsWatched(newIsWatched)}
                                position="top-right"
                            />
                            <FavoriteButton
                                movie={movie}
                                isFavorite={false}
                                onFavoritesChange={() => console.log('Favorite status changed')}
                                position="top-right"
                            />
                        </div>
                    <div className="movie-part">
                        <h2 className="text-center">{title}</h2>
                        {tagline && <p className="tagline text-center"><em>"{tagline}"</em></p>}
                        <div className="genres-buttons d-flex flex-wrap justify-content-center gap-2">
                            {genres.map((genre) => (
                                <button
                                    key={genre.id}
                                    className="genre-button btn btn-outline-warning"
                                    onClick={() => navigate(`/genre/${genre.id}`)} // Türlere göre yönlendirme
                                >
                                    {genre.name}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="movie-part">
                        <p><strong>Rating:</strong> {vote_average}/10</p>
                        {director && (
                            <p><strong>Director:</strong> {director.name}</p>
                        )}
                        <p><strong>Runtime:</strong> {runtime ? `${runtime} minutes` : 'N/A'}</p>
                        <p><strong>Release Date:</strong> {release_date || 'N/A'}</p>
                        <p><strong>Overview:</strong> {overview || 'No overview available.'}</p>
                    </div>
                </div>
            </div>
            </div>
            {/* Oyuncular bölümü */}
            {cast.length > 0 && (
                <div className="container-fluid movie-cast">
                    <h3 className="text-center mb-4">Cast:</h3>
                    <div className="cast-list">
                        {cast.map(actor => (
                            <div key={actor.id} className="cast-item">
                                <img
                                    src={actor.profile_path ? `https://image.tmdb.org/t/p/w200${actor.profile_path}` : '/images/default-profile.png'}
                                    alt={actor.name}
                                    className="cast-photo"
                                />
                                <span>{actor.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MovieDetailsPage;
