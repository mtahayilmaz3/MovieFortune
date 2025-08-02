
import React, { useState } from 'react';
import { register } from '../../services/api';
import './Register.css'; // Stil dosyası
import BackButton from '../../components/BackButton/BackButton';
import { useNavigate } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle, FaEye, FaEyeSlash } from 'react-icons/fa';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
    const navigate = useNavigate();

    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const passwordCriteria = {
        hasUppercase: /[A-Z]/.test(password),
        hasLowercase: /[a-z]/.test(password),
        hasNumber: /\d/.test(password),
        hasSymbol: /[@$!%*?&]/.test(password),
        minLength: password.length >= 8,
    };

    const handleRegister = async () => {
        setMessage(''); // Önceki mesajı sıfırla

        if (!isValidEmail(email)) {
            setMessage('Invalid email format.');
            setTimeout(() => setMessage(''), 5000);
            return;
        }

        if (Object.values(passwordCriteria).includes(false)) {
            setMessage('Password does not meet all requirements.');
            setTimeout(() => setMessage(''), 5000);
            return;
        }

        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            setTimeout(() => setMessage(''), 5000);
            return;
        }

        const result = await register(name, email, password);
        if (result.message) {
            setMessage('User registered successfully!');
            setTimeout(() => setMessage(''), 3000);
        } else if (result.error) {
            setMessage(result.error);
            setTimeout(() => setMessage(''), 5000);
        }
    };

    return (
        <div className="hero">
            <BackButton />
            
            <div className="form-container">
                <h2>Create an Account</h2>
                <div className="form-group">
                                <label>Name</label>
                                <div className="input-container no-icon">
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <div className="input-container">
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                    <span className="input-icon">
                                        {email && (isValidEmail(email) ? <FaCheckCircle color="green" /> : <FaTimesCircle color="red" />)}
                                    </span>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <div className="input-container">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter your password"
                                        value={password}
                                        onFocus={() => setShowPasswordRequirements(true)}
                                        onBlur={() => setShowPasswordRequirements(false)}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <span
                                        className="input-icon password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </span>
                                </div>
                            </div>
                            {showPasswordRequirements && (
                                <div className="password-requirements-box">
                                    <div className="password-requirements">
                                        <span className={passwordCriteria.hasUppercase ? 'valid' : 'invalid'}>
                                            {passwordCriteria.hasUppercase ? <FaCheckCircle /> : <FaTimesCircle />} Uppercase
                                        </span>
                                        <span className={passwordCriteria.hasLowercase ? 'valid' : 'invalid'}>
                                            {passwordCriteria.hasLowercase ? <FaCheckCircle /> : <FaTimesCircle />} Lowercase
                                        </span>
                                        <span className={passwordCriteria.hasNumber ? 'valid' : 'invalid'}>
                                            {passwordCriteria.hasNumber ? <FaCheckCircle /> : <FaTimesCircle />} Number
                                        </span>
                                        <span className={passwordCriteria.hasSymbol ? 'valid' : 'invalid'}>
                                            {passwordCriteria.hasSymbol ? <FaCheckCircle /> : <FaTimesCircle />} Symbol
                                        </span>
                                        <span className={passwordCriteria.minLength ? 'valid' : 'invalid'}>
                                            {passwordCriteria.minLength ? <FaCheckCircle /> : <FaTimesCircle />} 8+ Characters
                                        </span>
                                    </div>
                                </div>
                            )}
                            <div className="form-group">
                                <label>Confirm Password</label>
                                <div className="input-container">
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        placeholder="Re-enter your password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                    />
                                    <span
                                        className="input-icon password-toggle"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                    </span>
                                </div>
                            </div>
                            <button className="submit-button" onClick={handleRegister}>
                                Register
                            </button>
                        </div>
                        {message && (
                            <div className="notification-box alert alert-warning position-fixed">
                                {message}
                            </div>
                        )}
        </div>
    );
};

export default Register;