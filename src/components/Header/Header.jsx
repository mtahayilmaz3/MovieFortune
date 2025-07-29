import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHome, FaStar, FaHeart, FaBookmark, FaUser, FaSignInAlt } from 'react-icons/fa';
import './Header.css';

const Header = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [isMobile, setIsMobile] = useState(false);
    const suggestionsRef = useRef(null);
    const navigate = useNavigate();

    // Mobil kontrol hook'u
    useEffect(() => {
        const checkIsMobile = () => {
            setIsMobile(window.innerWidth <= 576);
        };
        
        checkIsMobile();
        window.addEventListener('resize', checkIsMobile);
        
        return () => window.removeEventListener('resize', checkIsMobile);
    }, []);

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
            navigate(`/search/${searchQuery}`);
            setSuggestions([]);
        }
    };

    const handleLogout = () => {
        const confirmLogout = window.confirm('Are you sure you want to log out?');
        if (confirmLogout) {
            localStorage.removeItem('token');
            setIsLoggedIn(false);
            setMessage('Logged out successfully');
            setTimeout(() => setMessage(''), 3000);
            navigate('/');
        }
    };

    const navigateProtected = (path) => {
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

    const toggleMenu = () => {
        setIsMenuOpen((prev) => !prev);
    };

    const handleSuggestionClick = (suggestion) => {
        navigate(`/movie/${suggestion.id}`);
        setSearchQuery('');
        setSuggestions([]);
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsLoggedIn(!!token);

        const handleClickOutside = (event) => {
            if (
                suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target)
            ) {
                setSuggestions([]);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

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
        <header className="header">
            <div className="header-left">
                <div className="logo-container" onClick={() => navigate('/')}>
                    <img src="/images/logo.png" alt="Logo" className="logo" />
                    <span className="header-title">Movie Fortune</span>
                </div>
                {/* Mobilde profile'ı buraya taşıyalım */}
                <div className="profile-container mobile-profile">
                    <img
                        src="/images/profilePicture.png"
                        alt="Profile"
                        className="profile-picture"
                        onClick={toggleMenu}
                    />
                    {isMenuOpen && (
                        <div className="dropdown-menu">
                            <button onClick={() => navigateProtected('/profile')}>
                                <FaUser /> My Profile
                            </button>
                            {isLoggedIn ? (
                                <button onClick={handleLogout}>
                                    <FaSignInAlt /> Log Out
                                </button>
                            ) : (
                                <button
                                    onClick={() => {
                                        localStorage.setItem('showWelcomeMessage', 'true');
                                        navigate('/login');
                                    }}
                                >
                                    <FaSignInAlt /> Log In
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="header-center" ref={suggestionsRef}>
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search for movies..."
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        fetchSuggestions(e.target.value);
                    }}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                {suggestions.length > 0 && (
                    <ul className="suggestions-list">
                        {suggestions.map((suggestion) => (
                            <li
                                key={suggestion.id}
                                className="suggestion-item"
                                onClick={() => handleSuggestionClick(suggestion)}
                            >
                                {suggestion.title}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="header-right">
                <div className="divider" />

                <button className="icon-button" onClick={() => navigate('/')}>
                    <FaHome /> Home
                </button>
                <button className="icon-button" onClick={() => navigate('/popular')}>
                    <FaStar /> Popular
                </button>
                <div className="divider" />
                <button
                    className="icon-button"
                    onClick={() => navigateProtected('/favorites')}
                >
                    <FaHeart /> {isMobile ? 'Favs' : 'Favorites'}
                </button>
                <button
                    className="icon-button"
                    onClick={() => navigateProtected('/watchedmovies')}
                >
                    <FaBookmark /> {isMobile ? 'Watched' : 'Watched Movies'}
                </button>
                <div className="divider" />
                {/* Desktop profile - mobilde gizli olacak */}
                <div className="profile-container desktop-profile">
                    <img
                        src="/images/profilePicture.png"
                        alt="Profile"
                        className="profile-picture"
                        onClick={toggleMenu}
                    />
                    {isMenuOpen && (
                        <div className="dropdown-menu">
                            <button onClick={() => navigateProtected('/profile')}>
                                <FaUser /> My Profile
                            </button>
                            {isLoggedIn ? (
                                <button onClick={handleLogout}>
                                    <FaSignInAlt /> Log Out
                                </button>
                            ) : (
                                <button
                                    onClick={() => {
                                        localStorage.setItem('showWelcomeMessage', 'true');
                                        navigate('/login');
                                    }}
                                >
                                    <FaSignInAlt /> Log In
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {message && <div className="welcome-box">{message}</div>}
        </header>
    );
};

export default Header;
