import React, { useState, useEffect } from 'react';
import {FaTwitter, FaInstagram, FaFacebookF} from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // Footer'ı scroll pozisyonu > 50px olduğunda göster
            const scrollPosition = window.scrollY;
            setIsVisible(scrollPosition > 50);
        };

        // Scroll event listener ekle
        window.addEventListener('scroll', handleScroll);
        
        // İlk yüklemede scroll pozisyonunu kontrol et
        handleScroll();

        // Cleanup function
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return (
        <footer className={`site-footer ${isVisible ? 'footer-visible' : 'footer-hidden'}`}>
            <div className="container">
                <div className="row g-4">
                    <div className="col-lg-4 col-md-6 col-6">
                        <div className="footer-section footer-about">
                            <h3>Movie Fortune</h3>
                            <p>Your gateway to discovering amazing movies. Explore, enjoy, and save your favorites!</p>
                        </div>
                    </div>
                    <div className="col-lg-4 col-md-6 col-6">
                        <div className="footer-section footer-links">
                            <h4>Quick Links</h4>
                            <ul className="list-unstyled">
                                <li><a href="/" className="text-decoration-none">Home</a></li>
                                <li><a href="/popular" className="text-decoration-none">Popular Movies</a></li>
                                <li><a href="/contact" className="text-decoration-none">Contact Us</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="col-lg-4 col-md-12 col-12">
                        <div className="footer-section footer-social">
                            <h4>Follow Us</h4>
                            <div className="social-icons d-flex justify-content-center justify-content-lg-start">
                                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="me-3">
                                    <FaFacebookF />
                                </a>
                                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="me-3">
                                    <FaTwitter />
                                </a>
                                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                                    <FaInstagram />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="footer-bottom">
                <div className="container">
                    <div className="row">
                        <div className="col-12 text-center">
                            <p className="mb-0">© {new Date().getFullYear()} Movie Fortune. All rights reserved.</p>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
