import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Home.css';

const Home = () => {
    const navigate = useNavigate(); // Sayfa yönlendirmesi için useNavigate hook'u
    const [flippedCards, setFlippedCards] = useState({ left: false, right: false });
    const [isMobile, setIsMobile] = useState(false);

    // Mobile kontrolü
    useEffect(() => {
        const checkIsMobile = () => {
            setIsMobile(window.innerWidth <= 767);
        };
        
        checkIsMobile();
        window.addEventListener('resize', checkIsMobile);
        
        return () => window.removeEventListener('resize', checkIsMobile);
    }, []);

    // Kart tıklama fonksiyonu - mobile için özel
    const handleCardClick = (cardType, action) => {
        if (isMobile) {
            if (!flippedCards[cardType]) {
                // İlk tıklama: sadece kartı çevir
                setFlippedCards(prev => ({ ...prev, [cardType]: true }));
            } else {
                // İkinci tıklama: işlevi gerçekleştir
                action();
            }
        } else {
            // Desktop'ta direkt işlevi gerçekleştir
            action();
        }
    };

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
            <div className="container-fluid h-100">
                {/* Mobile için fal açıklaması - row dışında */}
                <div className="fortune-explanation d-block d-lg-none">
                    <h2>🔮 Sinema Falınız</h2>
                    <p>Kartlara dokunun ve kaderinizin size hazırladığı sinema deneyimini keşfedin...</p>
                    <p className="instruction">
                        {!flippedCards.left && !flippedCards.right 
                            ? "🃏 Kartlardan birini seçin ve falınızı okuyun" 
                            : "🎬 Aynı karta tekrar dokunun ve yolculuğunuza başlayın"
                        }
                    </p>
                </div>
                
                <div className="row h-100 split-container">
                    {/* Desktop: Sol kart - Mobile: Sol kart */}
                    <div className="col-lg-4 col-6 left-section d-flex flex-column justify-content-center align-items-center order-1 order-lg-1">
                        <div className="card-description mobile-only d-block d-lg-none">
                            <h3>🌟 Popüler Yol</h3>
                            <p>Kalabalığın tercih ettiği filmleri keşfedin</p>
                        </div>
                        <div className="tarot-button-container">
                            <div 
                                className={`card ${flippedCards.left ? 'flipped' : ''}`} 
                                onClick={() => handleCardClick('left', handlePopularMovies)}
                            >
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
                                        "Kalabalığın nabzını tutan filmler sizi bekliyor. Trend olan yapımlar arasından seçim yaparak, çağın ruhunu yakalayacaksınız. Popüler olan her zaman doğru seçimdir."
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Desktop: Orta başlık - Mobile: Gizli */}
                    <div className="col-lg-4 d-none d-lg-flex flex-column justify-content-center align-items-center order-2">
                        {/* Desktop için ortadaki başlık */}
                        <div className="center-text-container d-none d-lg-block">
                            <span className="movie-fortune-title">Movie Fortune</span>
                            <div className="scrolling-text">
                                <span>Step into unknown</span>
                                <span>and unveil your</span>
                                <span>cinematic destiny.</span>
                                <span>Cards hold the key.</span>
                                <span>Choose wisely.</span>
                            </div>
                        </div>
                    </div>

                    {/* Desktop: Sağ kart - Mobile: Sağ kart */}
                    <div className="col-lg-4 col-6 right-section d-flex flex-column justify-content-center align-items-center order-3">
                        <div className="card-description mobile-only d-block d-lg-none">
                            <h3>🎲 Kader Yolu</h3>
                            <p>Tesadüfün rehberliğinde keşfedin</p>
                        </div>
                        <div className="tarot-button-container">
                            <div 
                                className={`card ${flippedCards.right ? 'flipped' : ''}`} 
                                onClick={() => handleCardClick('right', handleRandomMovie)}
                            >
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
                                        "Bilinmezliğin cazibesine kapılın. Kader, size özel bir film deneyimi sunmaya hazır. Tesadüfler bazen en güzel keşiflere kapı aralar. Cesaretinizi toplayın!"
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Font link */}
                <link
                    href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&display=swap"
                    rel="stylesheet"
                />
            </div>
        </div>
    );
};

export default Home;
