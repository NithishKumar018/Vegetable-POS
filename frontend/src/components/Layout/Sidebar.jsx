import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ collapsed }) => {
    const menuItems = [
        { path: '/dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
        { path: '/products', icon: 'fa-box', label: 'Manage Products' },
        { path: '/customers', icon: 'fa-users', label: 'Manage Customers' },
        { path: '/sales', icon: 'fa-shopping-cart', label: 'Sales Entry' },
        { path: '/manage-sales', icon: 'fa-list-alt', label: 'Manage Sales' },
        { path: '/purchases', icon: 'fa-truck', label: 'Purchase Entry' },
        { path: '/manage-purchases', icon: 'fa-clipboard-list', label: 'Manage Purchases' },
        { path: '/payments', icon: 'fa-money-bill-wave', label: 'Manage Payments' },
        { path: '/sales-report', icon: 'fa-chart-pie', label: 'Sales Report' },
        { path: '/reports', icon: 'fa-file-alt', label: 'Reports' }
    ];

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <nav className="sidebar-nav">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? 'active' : ''}`
                        }
                        title={item.label}
                    >
                        <i className={`fas ${item.icon}`}></i>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button className="sidebar-link logout-btn" onClick={() => window.location.href = '/login'} title="Logout">
                    <i className="fas fa-sign-out-alt"></i>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
