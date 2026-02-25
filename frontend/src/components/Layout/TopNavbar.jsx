import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import config from '../../config';
import './TopNavbar.css';

const TopNavbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const profileDropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
                setShowProfileDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = async () => {
        await logout();
        window.location.href = '/login';
    };

    const handleProfileClick = () => {
        setShowProfileDropdown(false);
        navigate('/profile');
    };

    return (
        <nav className="modern-navbar">
            <div className="navbar-left">
                <div className="brand-section">
                    <img src={`${config.IMAGE_URL}/uploads/jj_invoice.png`} alt="JJ Logo" className="brand-logo" />
                    <h1 className="brand-name">JJ VEGETABLES</h1>
                </div>
            </div>

            <div className="navbar-center">
                <ul className="nav-links">
                    <li>
                        <div className="nav-item-link" onClick={() => navigate('/dashboard')}>
                            Dashboard
                        </div>
                    </li>
                    <li className="nav-item dropdown">
                        <div className="nav-item-link">
                            Operations <i className="fas fa-chevron-down"></i>
                        </div>
                        <div className="dropdown-menu">
                            <div className="dropdown-item" onClick={() => navigate('/products')}>Manage Products</div>
                            <div className="dropdown-item" onClick={() => navigate('/customers')}>Manage Customers</div>
                        </div>
                    </li>
                    <li className="nav-item dropdown">
                        <div className="nav-item-link">
                            Entries <i className="fas fa-chevron-down"></i>
                        </div>
                        <div className="dropdown-menu">
                            <div className="dropdown-item" onClick={() => navigate('/sales')}>Sales Entry</div>
                            <div className="dropdown-item" onClick={() => navigate('/purchases')}>Purchase Entry</div>
                            <div className="dropdown-item" onClick={() => navigate('/payments')}>Payment Entry</div>
                        </div>
                    </li>
                    <li className="nav-item dropdown">
                        <div className="nav-item-link">
                            Management <i className="fas fa-chevron-down"></i>
                        </div>
                        <div className="dropdown-menu">
                            <div className="dropdown-item" onClick={() => navigate('/manage-sales')}>Manage Sales</div>
                            <div className="dropdown-item" onClick={() => navigate('/manage-purchases')}>Manage Purchases</div>
                        </div>
                    </li>
                    <li className="nav-item dropdown">
                        <div className="nav-item-link">
                            Reports <i className="fas fa-chevron-down"></i>
                        </div>
                        <div className="dropdown-menu">
                            <div className="dropdown-item" onClick={() => navigate('/sales-report')}>Sales Report</div>
                            <div className="dropdown-item" onClick={() => navigate('/reports')}>Reports</div>
                        </div>
                    </li>
                </ul>
            </div>

            <div className="navbar-right">
                <div className="profile-dropdown" ref={profileDropdownRef}>
                    <button
                        className="profile-trigger"
                        onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    >
                        <div className="profile-avatar">
                            {user?.profile_image ? (
                                <img src={user.profile_image} alt="Profile" />
                            ) : (
                                <i className="fas fa-user-circle"></i>
                            )}
                        </div>
                        <span className="profile-name">{user?.full_name || user?.username}</span>
                        <i className={`fas fa-chevron-down dropdown-icon ${showProfileDropdown ? 'open' : ''}`}></i>
                    </button>

                    {showProfileDropdown && (
                        <div className="dropdown-menu profile-menu">
                            <button className="dropdown-item" onClick={handleProfileClick}>
                                <i className="fas fa-user"></i>
                                <span>My Profile</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default TopNavbar;
