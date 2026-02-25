import React, { useEffect } from 'react';
import './Toast.css';

const Toast = ({ id, message, type, onClose }) => {
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };

    return (
        <div className={`toast toast-${type}`}>
            <div className="toast-icon">
                <i className={icons[type]}></i>
            </div>
            <div className="toast-message">{message}</div>
            <button className="toast-close" onClick={onClose}>
                <i className="fas fa-times"></i>
            </button>
        </div>
    );
};

export default Toast;
