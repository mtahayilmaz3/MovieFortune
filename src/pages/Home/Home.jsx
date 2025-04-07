import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
    const navigate = useNavigate(); // Sayfa yönlendirmesi için useNavigate hook'u

    // Popüler filmler sayfasına yönlendiren fonksiyon
    const handlePopularMovies = () => {
        navigate('/popular'); // '/popular' rotasına yönlendir
    };

    // Rastgele bir film seçip o filme yönlendiren fonksiyon
    const handleRandomMovie = async () => {
        try {
            // 1 ile 500 arasında rastgele bir sayfa numarası seç
            const randomPage = Math.floor(Math.random() * 500) + 1;

            // TMDb API'sinden rastgele bir sayfadaki filmleri getir
            const response = await fetch(
                `https://api.themoviedb.org/3/discover/movie?api_key=d5b9d9c2863ac60e28150549e4ef3a13&sort_by=popularity.desc&vote_average.gte=7&primary_release_date.gte=1990-01-01&vote_count.gte=100&page=${randomPage}`
            );
            const data = await response.json();

            // Belirtilen kriterlere göre filmleri filtrele
            const filteredMovies = data.results.filter(
                movie =>
                    movie.vote_average >= 7 && // IMDb puanı en az 7
                    new Date(movie.release_date).getFullYear() >= 1990 && // 1990'dan sonra çıkmış
                    movie.vote_count >= 100 && // En az 100 oy almış
                    !movie.genre_ids.some(genre => [16, 10402].includes(genre)) // Animasyon ve Müzik türleri hariç
            );

            // Filtrelenen filmlerden rastgele birini seç
            const randomMovie = filteredMovies[Math.floor(Math.random() * filteredMovies.length)];

            if (randomMovie) {
                navigate(`/movie/${randomMovie.id}`); // Seçilen filme yönlendir
            } else {
                console.error('No movies found matching the criteria.'); // Uygun film bulunamazsa hata
            }
        } catch (error) {
            console.error('Error fetching random movie:', error); // API çağrısı sırasında hata
        }
    };

    return (
        <div className="hero">
            <div className="split-container">
                {/* Sol Tarot Kartı */}
                <div className="left-section">
                    <div className="tarot-button-container">
                        <div className="card" onClick={handlePopularMovies}>
                            {/* Kartın ön yüzü */}
                            <div className="card-front">
                                <img
                                    src="/images/tarot1.png"
                                    alt="Select Genre"
                                />
                            </div>
                            {/* Kartın arka yüzü */}
                            <div className="card-back">
                                <img src="/images/tarot1back.png" alt="Tarot Back" />
                                <div className="card-back-text">
                                    "Choose your vibe, shape your journey. Drama, action, comedy – the choice is yours. Dive into the world of genres!
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ortadaki Başlık ve Kaydırmalı Yazı */}
                <link
                    href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&display=swap"
                    rel="stylesheet"
                />
                <div className="center-text-container">
                    <span className="movie-fortune-title">Movie Fortune</span>
                    <div className="scrolling-text">
                        {/* Kaydırmalı yazılar */}
                        <span>Step into unknown</span>
                        <span>and unveil your</span>
                        <span>cinematic destiny.</span>
                        <span>Cards hold the key.</span>
                        <span>Choose wisely.</span>
                    </div>
                </div>

                {/* Sağ Tarot Kartı */}
                <div className="right-section">
                    <div className="tarot-button-container">
                        <div className="card" onClick={handleRandomMovie}>
                            {/* Kartın ön yüzü */}
                            <div className="card-front">
                                <img
                                    src="/images/tarot2.png"
                                    alt="Random Movie"
                                />
                            </div>
                            {/* Kartın arka yüzü */}
                            <div className="card-back">
                                <img src="/images/tarot2back.png" alt="Tarot Back" />
                                <div className="card-back-text">
                                    Take a chance and let destiny pick your next adventure. One click, endless possibilities. Your story starts here!
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
