import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = () => {
    return (
        <div className="loading-spinner">
            <img src="/images/logo.png" alt="Loading..." className="spinner-image" />
        </div>
    );
};

export default LoadingSpinner;