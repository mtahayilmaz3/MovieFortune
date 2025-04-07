import React from 'react';
// İkonlar için gerekli olan react-icons kütüphanesinden import
import { FaMapMarkerAlt, FaPhoneAlt, FaFax, FaEnvelope } from 'react-icons/fa';
// Geri butonu bileşeni import ediliyor
import BackButton from '../../components/BackButton/BackButton'; // BackButton bileşeni eklendi
// Sayfa için kullanılan CSS dosyası import ediliyor
import './ContactUs.css';

// ContactUs bileşeni
const ContactUs = () => {
    return (
        <div className="contact-us">
            {/* BackButton bileşeni ekleniyor */}
            <BackButton /> {/* BackButton çağrıldı */}

            {/* Harita iframe alanı */}
            <div className="contact-us-map">
                <iframe
                    // Google Maps iframe ekleniyor
                    title="Google Map"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3010.339887726557!2d28.91596426004944!3d41.01781934534749!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cabbb1ade07b4d%3A0x41372ea4b54356d2!2sBiruni%20%C3%9Cniversitesi!5e0!3m2!1str!2str!4v1735995493123!5m2!1str!2str"
                    width="100%"
                    height="400"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                ></iframe>
            </div>

            {/* İletişim bilgileri bölümü */}
            <div className="contact-us-details">
                <h2 className="contact-us-title">Contact Us</h2>
                <ul>
                    {/* Adres bilgisi */}
                    <li>
                        <FaMapMarkerAlt className="contact-icon" />
                        <div>
                            <strong>Address:</strong>
                            <p>Merkezefendi Mahallesi G/75 Sk. No: 1-13 Zeytinburnu/İstanbul</p>
                        </div>
                    </li>
                    {/* Telefon bilgisi */}
                    <li>
                        <FaPhoneAlt className="contact-icon" />
                        <div>
                            <strong>Telephone:</strong>
                            <p>444 82 76 (MF)</p>
                        </div>
                    </li>
                    {/* Faks bilgisi */}
                    <li>
                        <FaFax className="contact-icon" />
                        <div>
                            <strong>Fax:</strong>
                            <p>+90 212 416 46 46</p>
                        </div>
                    </li>
                    {/* E-posta bilgisi */}
                    <li>
                        <FaEnvelope className="contact-icon" />
                        <div>
                            <strong>Email:</strong>
                            <p>
                                <a href="mailto:moviefortunecom@gmail.com">moviefortunecom@gmail.com</a>
                            </p>
                        </div>
                    </li>
                </ul>

                {/* Harita bağlantısı */}
                <a
                    href="https://www.google.com/maps?ll=41.017305,28.922175&z=16&t=m&hl=tr&gl=TR&mapclient=embed"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="map-link"
                >
                    View on map
                </a>
            </div>
        </div>
    );
};

export default ContactUs;
