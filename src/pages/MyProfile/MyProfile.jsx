import React, { useEffect, useState } from "react";
import "./MyProfile.css";
import { Bar, Pie } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import BackButton from '../../components/BackButton/BackButton'; // BackButton bileşeni eklendi


import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend,
} from "chart.js";

// Gerekli elemanları kaydet
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const MyProfile = () => {
    const [profileData, setProfileData] = useState({
        name: " ",
        email: " ",
        favoritesCount: 0,
        watchedCount: 0, // Watched movies sayısı
        totalWatchTime: 0,
        monthlyWatchData: {},
        favoriteGenres: {},
    });

    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Watched Summary API'sini çekiyoruz
    useEffect(() => {
        const fetchWatchedSummary = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(
                    "http://localhost:5001/api/profile/watched-summary",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                const data = await response.json();

                setProfileData((prev) => ({
                    ...prev,
                    totalWatchTime: data.totalTime || 0,
                    monthlyWatchData: data.monthlyData || {},
                }));
            } catch (error) {
                console.error("Error fetching watched summary:", error);
            }
        };

        fetchWatchedSummary();
    }, []);

    // Watched Movies API'sini çekiyoruz
    useEffect(() => {
        const fetchWatchedMovies = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(
                    "http://localhost:5001/api/watched",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                const data = await response.json();

                setProfileData((prev) => ({
                    ...prev,
                    watchedCount: data.watchedIds?.length || 0, // Watched movies sayısını alıyoruz
                }));
            } catch (error) {
                console.error("Error fetching watched movies:", error);
            }
        };

        fetchWatchedMovies();
    }, []);

    // Favorite Genres API'sini çekiyoruz
    useEffect(() => {
        const fetchFavoriteGenres = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(
                    "http://localhost:5001/api/profile/favorite-genres",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                const data = await response.json();

                setProfileData((prev) => ({
                    ...prev,
                    favoriteGenres: data.favoriteGenres || {},
                }));
            } catch (error) {
                console.error("Error fetching favorite genres:", error);
            }
        };

        fetchFavoriteGenres();
    }, []);

    // Favori filmleri çekiyoruz
    useEffect(() => {
        const fetchFavorites = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem("token");
                const response = await fetch("http://localhost:5001/api/favorites", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const data = await response.json();

                setFavorites(data.favorites || []);
                setProfileData((prev) => ({
                    ...prev,
                    favoritesCount: data.favorites?.length || 0,
                }));
            } catch (error) {
                console.error("Error fetching favorites:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFavorites();
    }, []);

    const monthlyWatchChartData = {
        labels: Array.from({ length: 12 }, (_, i) => {
            const date = new Date();
            date.setMonth(date.getMonth() - (11 - i));
            return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
        }),
        datasets: [
            {
                label: "Monthly Watch Time (hours)",
                data: Array.from({ length: 12 }, (_, i) => {
                    const date = new Date();
                    date.setMonth(date.getMonth() - (11 - i));
                    const key = date.toISOString().slice(0, 7);
                    const minutes = profileData.monthlyWatchData[key] || 0;
                    return (minutes / 60).toFixed(1); // Saate çeviriyoruz

                }),
                backgroundColor: "#007bff",
                borderColor: "#0056b3",
                borderWidth: 1,
            },
        ],
    };


    const totalGenres = Object.values(profileData.favoriteGenres).reduce(
        (acc, value) => acc + value,
        0
    );

    const favoriteGenresChartData = {
        labels: Object.keys(profileData.favoriteGenres),
        datasets: [
            {
                data: Object.values(profileData.favoriteGenres).map(
                    (count) => ((count / totalGenres) * 100).toFixed(1)
                ),
                backgroundColor: ["#FF5733", "#FF8D1A", "#FFC300", "#DAF7A6", "#33FF57", "#1AFFD5", "#33C4FF", "#335BFF", "#8A33FF", "#FF33A1",],

                hoverBackgroundColor: ["#FF5733AA", "#FF8D1AAA", "#FFC300AA", "#DAF7A6AA", "#33FF57AA", "#1AFFD5AA", "#33C4FFAA", "#335BFFAA", "#8A33FFAA", "#FF33A1AA",],
            },
        ],
    };

    // Carousel kaydırma mekanizması - Düzeltilmiş versiyon
    useEffect(() => {
        let interval;
        
        const startCarousel = () => {
            interval = setInterval(() => {
                const carousel = document.querySelector(".recent-movies-carousel");
                if (carousel && favorites.length > 0) {
                    const movieCard = carousel.querySelector(".recent-movie");
                    if (movieCard) {
                        const movieWidth = movieCard.offsetWidth;
                        const gap = 12; // gap-3 = 12px
                        const scrollStep = movieWidth + gap;
                        
                        // Mevcut scroll pozisyonu
                        const currentScroll = carousel.scrollLeft;
                        const maxScroll = carousel.scrollWidth - carousel.clientWidth;
                        
                        // Eğer sona yaklaştıysak veya ulaştıysak başa dön
                        if (currentScroll >= maxScroll - 10) {
                            carousel.scrollTo({
                                left: 0,
                                behavior: 'smooth'
                            });
                        } else {
                            // Bir sonraki filme geç
                            carousel.scrollTo({
                                left: currentScroll + scrollStep,
                                behavior: 'smooth'
                            });
                        }
                    }
                }
            }, 2000); // 2 saniyede bir kaydır
        };

        // Favori filmler yüklendiğinde carousel'i başlat
        if (favorites.length > 0 && !loading) {
            startCarousel();
        }

        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
    }, [favorites, loading]); // favorites ve loading state'i değiştiğinde yeniden çalıştır
    // 1. Yeni API'den kullanıcı bilgilerini çekmek için useEffect ekleyelim
    useEffect(() => {
        const fetchProfileInfo = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch("http://localhost:5001/api/profile-info", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const data = await response.json();

                if (response.ok) {
                    setProfileData((prev) => ({
                        ...prev,
                        name: data.name || "Unknown User", // Gelen ismi güncelle
                        email: data.email || "No Email", // Gelen e-postayı güncelle
                    }));
                } else {
                    console.error("Failed to fetch profile info:", data.error);
                }
            } catch (error) {
                console.error("Error fetching profile info:", error);
            }
        };

        fetchProfileInfo();
    }, []); // useEffect'in sonuna boş bir bağımlılık dizisi koyduk



    return (
        <div className="MyProfile">
            <BackButton /> {/* BackButton çağrıldı */}

            {/* Hero Section */}
            <div className="container-fluid px-3 px-md-4">
                <div className="profile-header text-center mb-4">
                    <h2 className="display-5 fw-bold mb-2">{profileData.name}</h2> {/* Kullanıcı Adı */}
                    <p className="lead">{profileData.email}</p> {/* Kullanıcı E-Postası */}
                </div>

                {/* Stats Cards - Responsive Grid */}
                <div className="row g-3 mb-5">
                    <div className="col-12 col-md-4">
                        <div
                            className="stat-card h-100 d-flex flex-column justify-content-center text-center p-3 p-md-4"
                            onClick={() => navigate("/favorites")}
                            role="button"
                            tabIndex={0}
                        >
                            <h3 className="h5 mb-2">Favorites</h3>
                            <p className="display-6 mb-0">{profileData.favoritesCount}</p>
                        </div>
                    </div>
                    <div className="col-12 col-md-4">
                        <div
                            className="stat-card h-100 d-flex flex-column justify-content-center text-center p-3 p-md-4"
                            onClick={() => navigate("/watchedmovies")}
                            role="button"
                            tabIndex={0}
                        >
                            <h3 className="h5 mb-2">Watched Movies</h3>
                            <p className="display-6 mb-0">{profileData.watchedCount}</p>
                        </div>
                    </div>
                    <div className="col-12 col-md-4">
                        <div className="stat-card h-100 d-flex flex-column justify-content-center text-center p-3 p-md-4">
                            <h3 className="h5 mb-2">Total Watch Time</h3>
                            <p className="display-6 mb-0">{Math.floor(profileData.totalWatchTime / 60)} hours</p>
                        </div>
                    </div>
                </div>

                {/* Charts - Responsive Grid */}
                <div className="row g-4 mb-5">
                    <div className="col-12 col-lg-6">
                        <div className="chart h-100 p-3">
                            <h3 className="h5 text-center mb-3">Monthly Watch Time</h3>
                            <div className="chart-wrapper">
                                <Bar 
                                    data={monthlyWatchChartData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-lg-6">
                        <div className="chart h-100 p-3">
                            <h3 className="h5 text-center mb-3">Favorite Genres</h3>
                            <div className="chart-wrapper">
                                {Object.keys(profileData.favoriteGenres).length > 0 ? (
                                    <Pie
                                        data={favoriteGenresChartData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                tooltip: {
                                                    callbacks: {
                                                        label: (context) =>
                                                            `${context.label}: ${context.raw}%`,
                                                    },
                                                },
                                            },
                                        }}
                                    />
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center h-100">
                                        <p className="text-muted">Loading...</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Favorite Movies */}
                <div className="recent-movies">
                    <h3 className="h4 mb-4 text-center">Favorite Movies</h3>
                    {loading ? (
                        <div className="d-flex justify-content-center">
                            <div className="spinner-border text-warning" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : favorites.length > 0 ? (
                        <div className="container-fluid p-0">
                            <div className="recent-movies-carousel d-flex gap-3 overflow-auto pb-3" style={{ paddingLeft: '0', marginLeft: '0' }}>
                                {favorites.map((movie) => (
                                    <div
                                        key={movie.id}
                                        className="recent-movie flex-shrink-0"
                                        onClick={() => navigate(`/movie/${movie.id}`)}
                                        role="button"
                                        tabIndex={0}
                                    >
                                        <div className="movie-card">
                                            <img
                                                src={
                                                    movie.poster_path
                                                        ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
                                                        : "/images/default-poster.jpg"
                                                }
                                                alt={movie.title || "No Title"}
                                                className="img-fluid"
                                            />
                                            <p className="mt-2 text-center small">{movie.title || "Untitled"}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-muted">No favorite movies yet!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyProfile;
