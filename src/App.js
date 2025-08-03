import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Home from './pages/Home/Home';
import GenreMovies from './pages/GenreMovies/GenreMovies';
import MovieDetailsPage from './pages/MovieDetailsPage/MovieDetailsPage';
import SearchResults from './pages/SearchResults/SearchResults';
import PopularMovies from './pages/PopularMovies/PopularMovies'; // PopularMovies bileşeni import edildi
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer'; // Footer bileşeni import edildi
import BackToTop from './components/BackToTop/BackToTop'; // BackToTop import
import Register from './components/Register/Register'; // Register bileşeni import edildi
import Login from './components/Login/Login'; // Login bileşeni import edildi
import Favorites from './pages/Favorites/Favorites'; // Favorites bileşeni import edildi
import MyProfile from './pages/MyProfile/MyProfile';
import ContactUs from './pages/ContactUs/ContactUs';
import WatchedMovies from './pages/WatchedMovies/WatchedMovies';



const App = () => {
    return (
        <Router>
            <Header />
            <main className="main-content">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/genre/:id" element={<GenreMovies />} />
                    <Route path="/movie/:id" element={<MovieDetailsPage />} />
                    <Route path="/search/:query" element={<SearchResults />} />
                    <Route path="/popular" element={<PopularMovies />} /> {/* Popular Movies rotası eklendi */}
                    <Route path="/register" element={<Register />} /> {/* Register rotası eklendi */}
                    <Route path="/login" element={<Login />} /> {/* Login rotası eklendi */}
                    <Route path="/favorites" element={<Favorites />} /> {/* Favorites rotası eklendi */}
                    <Route path="/profile" element={<MyProfile />} />
                    <Route path="/contact" element={<ContactUs />} />
                    <Route path="/watchedmovies" element={<WatchedMovies />} />
                </Routes>
            </main>
            <Footer /> {/* Footer bileşeni eklendi */}
            <BackToTop /> {/* Her sayfada görünmesi için buraya ekledik */}
        </Router>
    );
};

export default App;
