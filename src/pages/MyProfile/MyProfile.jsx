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
        name: "John Doe",
        email: "john.doe@example.com",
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

    // Carousel kaydırma mekanizması
    useEffect(() => {
        const interval = setInterval(() => {
            const carousel = document.querySelector(".recent-movies-carousel");
            if (carousel) {
                const movieWidth = carousel.querySelector(".recent-movie")?.offsetWidth || 200; // Her filmin genişliği
                carousel.scrollLeft += movieWidth + 20; // Genişlik + gap kadar kaydır

                // Eğer son filme ulaştıysak başa dön
                if (carousel.scrollLeft >= carousel.scrollWidth - carousel.clientWidth) {
                    carousel.scrollLeft = 0;
                }
            }
        }, 1500); // Her 1.5 saniyede bir kaydır

        return () => clearInterval(interval); // Temizlik için interval'i temizle
    }, []);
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
            <div className="profile-container">
                <div className="profile-header">
                    <h2>{profileData.name}</h2> {/* Kullanıcı Adı */}
                    <p>{profileData.email}</p> {/* Kullanıcı E-Postası */}
                </div>


                <div className="profile-stats">
                    <div
                        className="stat-card"
                        onClick={() => navigate("/favorites")} // Favorites sayfasına yönlendirme
                    >
                        <h3>Favorites</h3>
                        <p>{profileData.favoritesCount}</p>
                    </div>
                    <div
                        className="stat-card"
                        onClick={() => navigate("/watchedmovies")} // Watched Movies sayfasına yönlendirme
                    >
                        <h3>Watched Movies</h3>
                        <p>{profileData.watchedCount}</p> {/* Watched movies sayısı */}
                    </div>
                    <div className="stat-card">
                        <h3>Total Watch Time</h3>
                        <p>{Math.floor(profileData.totalWatchTime / 60)} hours</p>
                    </div>
                </div>

                <div className="charts-container">
                    <div className="chart">
                        <h3>Monthly Watch Time</h3>
                        <Bar data={monthlyWatchChartData}/>
                    </div>

                    <div className="chart">
                        <h3>Favorite Genres</h3>
                        {Object.keys(profileData.favoriteGenres).length > 0 ? (
                            <Pie
                                data={favoriteGenresChartData}
                                options={{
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
                            <p>Loading...</p>
                        )}
                    </div>
                </div>

                <div className="recent-movies">
                    <h3>Favorite Movies</h3>
                    {loading ? (
                        <p>Loading...</p>
                    ) : favorites.length > 0 ? (
                        <div className="recent-movies-carousel">
                            {favorites.map((movie) => (
                                <div
                                    key={movie.id}
                                    className="recent-movie"
                                    onClick={() => navigate(`/movie/${movie.id}`)}
                                >
                                    <img
                                        src={
                                            movie.poster_path
                                                ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
                                                : "/images/default-poster.jpg"
                                        }
                                        alt={movie.title || "No Title"}
                                    />
                                    <p>{movie.title || "Untitled"}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>No favorite movies yet!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyProfile;
