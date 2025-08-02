import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHome, FaStar, FaHeart, FaBookmark, FaUser, FaSignInAlt } from 'react-icons/fa';
import './Header.css';

const Header = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [isMobile, setIsMobile] = useState(false);
    const [headerHeight, setHeaderHeight] = useState(80);
    const suggestionsRef = useRef(null);
    const profileRef = useRef(null);
    const mobileProfileRef = useRef(null);
    const mobileMenuRef = useRef(null);
    const hamburgerRef = useRef(null);
    const headerRef = useRef(null);
    const navigate = useNavigate();

    // Mobil kontrol hook'u
    useEffect(() => {
        const checkIsMobile = () => {
            const mobile = window.innerWidth <= 991;
            setIsMobile(mobile);
            // Desktop'a geçildiğinde menüleri kapat
            if (!mobile) {
                setIsMenuOpen(false);
                setIsProfileOpen(false);
            }
        };
        
        checkIsMobile();
        window.addEventListener('resize', checkIsMobile);
        
        return () => window.removeEventListener('resize', checkIsMobile);
    }, []);

    // Header yüksekliğini izle
    useEffect(() => {
        const updateHeaderHeight = () => {
            if (headerRef.current) {
                const height = headerRef.current.offsetHeight;
                setHeaderHeight(height + 10); // 10px margin ekle
            }
        };

        updateHeaderHeight();
        
        // Menü açılıp kapandığında yüksekliği güncelle
        const timer = setTimeout(updateHeaderHeight, 100);
        
        return () => clearTimeout(timer);
    }, [isMenuOpen]); // isMenuOpen değiştiğinde yeniden hesapla

    // Mobile menü açıkken back button'ı gizle
    useEffect(() => {
        if (isMenuOpen) {
            document.body.classList.add('mobile-menu-open');
        } else {
            document.body.classList.remove('mobile-menu-open');
        }
        
        // Cleanup function
        return () => {
            document.body.classList.remove('mobile-menu-open');
        };
    }, [isMenuOpen]);

    const fetchSuggestions = async (query) => {
        if (query.trim().length === 0) {
            setSuggestions([]);
            return;
        }
        try {
            const response = await fetch(
                `https://api.themoviedb.org/3/search/movie?api_key=d5b9d9c2863ac60e28150549e4ef3a13&query=${query}`
            );
            const data = await response.json();
            setSuggestions(data.results.slice(0, 10));
        } catch (error) {
            console.error('Error fetching suggestions:', error);
        }
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            setIsMenuOpen(false); // Mobile menüyü kapat
            navigate(`/search/${searchQuery}`);
            setSuggestions([]);
        }
    };

    const navigateProtected = (path) => {
        // Mobile menüyü kapat
        setIsMenuOpen(false);
        
        if (!isLoggedIn) {
            setMessage('Please log in to access this page');
            navigate('/login');
            setTimeout(() => {
                setMessage('');
            }, 3000);
        } else {
            navigate(path);
        }
    };

    const navigateAndCloseMenu = (path) => {
        setIsMenuOpen(false);
        navigate(path);
    };

    const toggleMenu = () => {
        setIsMenuOpen((prev) => !prev);
    };

    const toggleProfile = () => {
        setIsProfileOpen((prev) => !prev);
    };

    const handleSuggestionClick = (suggestion) => {
        setIsMenuOpen(false); // Mobile menüyü kapat
        navigate(`/movie/${suggestion.id}`);
        setSearchQuery('');
        setSuggestions([]);
    };

    useEffect(() => {
        const checkLoginStatus = () => {
            const token = localStorage.getItem('token');
            setIsLoggedIn(!!token);
        };

        // Initial check
        checkLoginStatus();

        // Listen for storage changes (when logout happens in another tab)
        window.addEventListener('storage', checkLoginStatus);

        const handleClickOutside = (event) => {
            // Suggestions için click outside - delayed check
            setTimeout(() => {
                if (
                    suggestionsRef.current &&
                    !suggestionsRef.current.contains(event.target)
                ) {
                    setSuggestions([]);
                }
            }, 100); // 100ms gecikme ile suggestion click'inin işlenmesini bekle
            
            // Mobile menü için click outside
            if (isMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
                // Hamburger butonuna tıklanmadığından emin ol
                if (hamburgerRef.current && !hamburgerRef.current.contains(event.target)) {
                    setIsMenuOpen(false);
                }
            }
            
            // Profile dropdown için click outside - sadece dropdown container dışında tıklanırsa kapat
            if (isProfileOpen) {
                const isDesktopProfile = profileRef.current && profileRef.current.contains(event.target);
                const isMobileProfile = mobileProfileRef.current && mobileProfileRef.current.contains(event.target);
                
                // Eğer dropdown container'ın dışında tıklanırsa kapat
                if (!isDesktopProfile && !isMobileProfile) {
                    setIsProfileOpen(false);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('storage', checkLoginStatus);
        };
    }, [isProfileOpen, isMenuOpen]); // isMenuOpen'ı da dependency olarak ekledik

    useEffect(() => {
        const showWelcome = localStorage.getItem('showWelcomeMessage');
        if (showWelcome) {
            setMessage('Welcome back, Film Lover!');
            setTimeout(() => {
                setMessage('');
                localStorage.removeItem('showWelcomeMessage');
            }, 3000);
        }
    }, []);

    return (
        <header className="header bg-dark" ref={headerRef}>
            <nav className="navbar navbar-expand-lg navbar-dark w-100 p-0">
                <div className="container-fluid px-3 py-2">
                    {/* Sol: Logo ve Title */}
                    <div className="navbar-brand d-flex align-items-center me-3" onClick={() => navigateAndCloseMenu('/')}>
                        <img src="/images/logo.png" alt="Logo" className="logo me-2" />
                        <span className="header-title text-white fw-bold d-none d-lg-inline">Movie Fortune</span>
                        <span className="header-title text-white fw-bold d-lg-none">MF</span>
                    </div>

                    {/* Orta: Desktop Arama çubuğu */}
                    <div className="header-center flex-grow-1 mx-3 d-none d-lg-block" ref={suggestionsRef}>
                        <div className="position-relative">
                            <input
                                type="text"
                                className="form-control search-input"
                                placeholder="Search for movies..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    fetchSuggestions(e.target.value);
                                }}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            {suggestions.length > 0 && (
                                <ul className="suggestions-list list-unstyled position-absolute">
                                    {suggestions.map((suggestion) => (
                                        <li
                                            key={suggestion.id}
                                            className="suggestion-item"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSuggestionClick(suggestion);
                                            }}
                                        >
                                            {suggestion.title}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    {/* Sağ: Desktop Navigasyon */}
                    <div className="d-none d-lg-flex align-items-center gap-2">
                        <div className="divider"></div>
                        <button className="btn icon-button d-flex align-items-center" onClick={() => navigateAndCloseMenu('/')}>
                            <FaHome className="me-1" /> Home
                        </button>
                        <button className="btn icon-button d-flex align-items-center" onClick={() => navigateAndCloseMenu('/popular')}>
                            <FaStar className="me-1" /> Popular
                        </button>
                        <div className="divider"></div>
                        <button
                            className="btn icon-button d-flex align-items-center"
                            onClick={() => navigateProtected('/favorites')}
                        >
                            <FaHeart className="me-1" /> Favorites
                        </button>
                        <button
                            className="btn icon-button d-flex align-items-center"
                            onClick={() => navigateProtected('/watchedmovies')}
                        >
                            <FaBookmark className="me-1" /> Watched
                        </button>
                        <div className="divider"></div>
                        
                        {/* Desktop Profile */}
                        <div className="profile-container position-relative" ref={profileRef}>
                            <img
                                src="/images/profilePicture.png"
                                alt="Profile"
                                className="profile-picture"
                                onClick={toggleProfile}
                            />
                            {isProfileOpen && (
                                <div className="dropdown-menu show position-absolute">
                                    <button 
                                        className="dropdown-item" 
                                        onClick={() => {
                                            console.log('My Profile clicked');
                                            navigateProtected('/profile');
                                            setIsProfileOpen(false);
                                        }}
                                    >
                                        <FaUser className="me-2" /> My Profile
                                    </button>
                                    <button 
                                        className="dropdown-item text-danger" 
                                        onClick={() => {
                                            console.log(isLoggedIn ? 'Logout clicked' : 'Login clicked');
                                            if (isLoggedIn) {
                                                localStorage.removeItem('token');
                                                setIsLoggedIn(false);
                                            }
                                            navigate('/login');
                                            setIsProfileOpen(false);
                                        }}
                                    >
                                        <FaSignInAlt className="me-2" /> {isLoggedIn ? 'Log Out' : 'Log In'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile: Profile ve Hamburger */}
                    <div className="d-lg-none d-flex align-items-center gap-2">
                        {/* Mobile Profile */}
                        <div className="profile-container position-relative" ref={mobileProfileRef}>
                            <img
                                src="/images/profilePicture.png"
                                alt="Profile"
                                className="profile-picture"
                                onClick={toggleProfile}
                            />
                            {isProfileOpen && (
                                <div className="dropdown-menu show position-absolute">
                                    <button 
                                        className="dropdown-item" 
                                        onClick={() => {
                                            console.log('Mobile Profile clicked');
                                            navigateProtected('/profile');
                                            setIsProfileOpen(false);
                                        }}
                                    >
                                        <FaUser className="me-2" /> My Profile
                                    </button>
                                    <button 
                                        className="dropdown-item text-danger" 
                                        onClick={() => {
                                            console.log(isLoggedIn ? 'Mobile Logout clicked' : 'Mobile Login clicked');
                                            if (isLoggedIn) {
                                                localStorage.removeItem('token');
                                                setIsLoggedIn(false);
                                            }
                                            navigate('/login');
                                            setIsProfileOpen(false);
                                        }}
                                    >
                                        <FaSignInAlt className="me-2" /> {isLoggedIn ? 'Log Out' : 'Log In'}
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        {/* Hamburger Menu Toggle */}
                        <button 
                            className="navbar-toggler border-0" 
                            type="button" 
                            onClick={toggleMenu}
                            ref={hamburgerRef}
                            aria-label="Toggle navigation"
                        >
                            <span className="navbar-toggler-icon"></span>
                        </button>
                    </div>
                </div>

                {/* Mobile Collapsible Menu - Sadece Mobile */}
                <div className={`mobile-only-collapse d-lg-none ${isMenuOpen ? 'mobile-show' : 'mobile-hide'}`} ref={mobileMenuRef}>
                    <div className="container-fluid px-3 py-2">
                        {/* Mobile Arama */}
                        <div className="mb-3" ref={suggestionsRef}>
                            <input
                                type="text"
                                className="form-control search-input"
                                placeholder="Search for movies..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    fetchSuggestions(e.target.value);
                                }}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            {suggestions.length > 0 && (
                                <ul className="suggestions-list list-unstyled position-absolute">
                                    {suggestions.map((suggestion) => (
                                        <li
                                            key={suggestion.id}
                                            className="suggestion-item"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSuggestionClick(suggestion);
                                            }}
                                        >
                                            {suggestion.title}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Mobile Navigation Grid */}
                        <div className="row g-1">
                            <div className="col-3">
                                <button className="btn icon-button w-100 d-flex flex-column align-items-center py-2" onClick={() => navigateAndCloseMenu('/')}>
                                    <FaHome className="mb-1" />
                                    <small>Home</small>
                                </button>
                            </div>
                            <div className="col-3">
                                <button className="btn icon-button w-100 d-flex flex-column align-items-center py-2" onClick={() => navigateAndCloseMenu('/popular')}>
                                    <FaStar className="mb-1" />
                                    <small>Popular</small>
                                </button>
                            </div>
                            <div className="col-3">
                                <button
                                    className="btn icon-button w-100 d-flex flex-column align-items-center py-2"
                                    onClick={() => navigateProtected('/favorites')}
                                >
                                    <FaHeart className="mb-1" />
                                    <small>Favorites</small>
                                </button>
                            </div>
                            <div className="col-3">
                                <button
                                    className="btn icon-button w-100 d-flex flex-column align-items-center py-2"
                                    onClick={() => navigateProtected('/watchedmovies')}
                                >
                                    <FaBookmark className="mb-1" />
                                    <small>Watched</small>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {message && (
                <div 
                    className="welcome-box alert alert-warning position-fixed"
                    style={{
                        top: `${headerHeight}px`,
                        right: '10px',
                        zIndex: 1000
                    }}
                >
                    {message}
                </div>
            )}
        </header>
    );
};

export default Header;
