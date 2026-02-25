import React from 'react';

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;

    const sizeClasses = {
        sm: { width: '400px' },
        md: { width: '600px' },
        lg: { width: '800px' },
        xl: { width: '1000px' }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal"
                style={sizeClasses[size]}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <h3 className="modal-title">{title}</h3>
                    <button className="modal-close" onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>
                <div className="modal-body">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;
