import React from 'react';

const LoadingSpinner = ({ size = 'md', text = '' }) => {
    const sizeMap = {
        sm: { width: '24px', height: '24px' },
        md: { width: '40px', height: '40px' },
        lg: { width: '60px', height: '60px' }
    };

    return (
        <div className="loading-container">
            <div className="spinner" style={sizeMap[size]}></div>
            {text && <p className="text-muted mt-2">{text}</p>}
        </div>
    );
};

export default LoadingSpinner;
