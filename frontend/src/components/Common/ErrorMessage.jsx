import React from 'react';

const ErrorMessage = ({ message, onRetry = null }) => {
    if (!message) return null;

    return (
        <div className="alert alert-error">
            <i className="fas fa-exclamation-circle"></i>
            <span>{message}</span>
            {onRetry && (
                <button onClick={onRetry} className="btn btn-sm btn-secondary" style={{ marginLeft: 'auto' }}>
                    <i className="fas fa-redo"></i> Retry
                </button>
            )}
        </div>
    );
};

export default ErrorMessage;
