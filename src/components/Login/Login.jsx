import React, { useState } from 'react';
import { login } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/BackButton/BackButton';
import './Login.css'; // Stil dosyası

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleLogin = async () => {
        try {
            const result = await login(email, password);
            if (result.token) {
                localStorage.setItem('token', result.token);
                localStorage.setItem('user_id', result.user.id);
                setMessage('Login successful!');
                navigate('/'); // Ana sayfaya yönlendir
                window.location.reload(); // Header durumunu güncellemek için sayfayı yenile
            } else {
                setMessage(result.error || 'Login failed. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
            setMessage('An error occurred. Please try again later.');
        }
    };

    return (
        <div className="hero">

            <BackButton navigate={navigate} /> {/* navigate prop olarak verildi */}

            <div className="form-container">
                <h2>Login</h2>
                <div className="form-group">
                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button className="submit-button" onClick={handleLogin}>
                    Login
                </button>

                {/* Kayıt Yönlendirme Mesajı */}
                <p className="redirect-message">
                    Don't have an account?{' '}
                    <button className="redirect-button" onClick={() => navigate('/register')}>
                        Register here
                    </button>
                </p>
            </div>
            {message && <p className="form-message">{"⚠️ " + message}</p>}

        </div>

    );
};

export default Login;