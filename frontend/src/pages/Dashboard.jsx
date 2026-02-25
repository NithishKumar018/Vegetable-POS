import React, { useState, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import api from '../services/api';
import './Dashboard.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        todaySales: 0,
        totalSales: 0,
        todayPurchases: 0,
        totalPurchases: 0,
        todayProfit: 0,
        topProduct: { name: 'N/A', quantity: 0 },
        customerCount: 0
    });

    const [salesTrend, setSalesTrend] = useState([]);
    const [topCustomers, setTopCustomers] = useState([]);
    const [productFlow, setProductFlow] = useState([]);
    const [recentEntries, setRecentEntries] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showSalesModal, setShowSalesModal] = useState(false);
    const [showProductsModal, setShowProductsModal] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, trendRes, customersRes, productsRes, recentRes] = await Promise.all([
                api.get('/dashboard/enhanced-stats'),
                api.get('/dashboard/last-7-days'),
                api.get('/dashboard/top-customers'),
                api.get('/dashboard/products-by-quantity'),
                api.get('/dashboard/recent-entries')
            ]);

            if (statsRes.data.success) setStats(statsRes.data.data);
            if (trendRes.data.success) setSalesTrend(trendRes.data.data);
            if (customersRes.data.success) setTopCustomers(customersRes.data.data);
            if (productsRes.data.success) setProductFlow(productsRes.data.data);
            if (recentRes.data.success) setRecentEntries(recentRes.data.data);
        } catch (error) {
            console.error('Dashboard data fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return `₹${parseFloat(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(0,0,0,0.8)',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(0,0,0,0.05)' }
            },
            x: {
                grid: { display: false }
            }
        }
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: { padding: 15, font: { size: 12 } }
            }
        }
    };

    const salesChartData = {
        labels: salesTrend.map(item => new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })),
        datasets: [{
            label: 'Sales',
            data: salesTrend.map(item => item.amount),
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            borderRadius: 6,
            barPercentage: 0.7,
        }]
    };

    const customerChartData = {
        labels: topCustomers.map(item => item.customer_name),
        datasets: [{
            data: topCustomers.map(item => item.total),
            backgroundColor: [
                'rgba(59, 130, 246, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(239, 68, 68, 0.8)',
                'rgba(139, 92, 246, 0.8)'
            ],
            borderWidth: 0
        }]
    };

    const productFlowData = {
        labels: productFlow.map(item => item.product_name),
        datasets: [{
            label: 'Quantity (kg)',
            data: productFlow.map(item => item.quantity),
            borderColor: 'rgba(59, 130, 246, 1)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4,
            borderWidth: 3,
            pointRadius: 5,
            pointBackgroundColor: 'rgba(59, 130, 246, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            fill: true
        }]
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading Dashboard...</p>
            </div>
        );
    }

    return (
        <div className="modern-dashboard">
            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card blue" onClick={() => setShowSalesModal(true)}>
                    <div className="stat-icon"><i className="fas fa-chart-line"></i></div>
                    <div className="stat-content">
                        <h3>Total Sales</h3>
                        <div className="stat-value">{formatCurrency(stats.totalSales)}</div>
                        <div className="stat-label">All Time Revenue</div>
                    </div>
                </div>

                <div className="stat-card green">
                    <div className="stat-icon"><i className="fas fa-dollar-sign"></i></div>
                    <div className="stat-content">
                        <h3>Today's Sales</h3>
                        <div className="stat-value">{formatCurrency(stats.todaySales)}</div>
                        <div className="stat-label">Today's Revenue</div>
                    </div>
                </div>

                <div className="stat-card purple">
                    <div className="stat-icon"><i className="fas fa-hand-holding-usd"></i></div>
                    <div className="stat-content">
                        <h3>Today's Profit</h3>
                        <div className="stat-value">{formatCurrency(stats.todayProfit)}</div>
                        <div className="stat-label">Net Profit/Loss</div>
                    </div>
                </div>

                <div className="stat-card orange" onClick={() => setShowProductsModal(true)}>
                    <div className="stat-icon"><i className="fas fa-trophy"></i></div>
                    <div className="stat-content">
                        <h3>Top Product</h3>
                        <div className="stat-value">{stats.topProduct.name}</div>
                        <div className="stat-label">{parseFloat(stats.topProduct.quantity).toFixed(2)} kg sold</div>
                    </div>
                </div>

                <div className="stat-card red">
                    <div className="stat-icon"><i className="fas fa-shopping-cart"></i></div>
                    <div className="stat-content">
                        <h3>Total Purchases</h3>
                        <div className="stat-value">{formatCurrency(stats.totalPurchases)}</div>
                        <div className="stat-label">All Time Spending</div>
                    </div>
                </div>

                <div className="stat-card teal">
                    <div className="stat-icon"><i className="fas fa-users"></i></div>
                    <div className="stat-content">
                        <h3>Customers</h3>
                        <div className="stat-value">{stats.customerCount}</div>
                        <div className="stat-label">Total Customers</div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="charts-grid">
                <div className="chart-card">
                    <h3>📊 Last 7 Days Sales</h3>
                    <div className="chart-wrapper">
                        <Bar data={salesChartData} options={chartOptions} />
                    </div>
                </div>

                <div className="chart-card">
                    <h3>🎯 Top 5 Customers</h3>
                    <div className="chart-wrapper">
                        {topCustomers.length > 0 ? (
                            <Pie data={customerChartData} options={pieOptions} />
                        ) : (
                            <div className="no-data">No customer data available</div>
                        )}
                    </div>
                </div>

                <div className="chart-card full-width">
                    <h3>📦 Product Sales Flow</h3>
                    <div className="chart-wrapper">
                        <Line data={productFlowData} options={chartOptions} />
                    </div>
                </div>
            </div>

            {/* Sales Modal */}
            {showSalesModal && (
                <div className="modal-backdrop" onClick={() => setShowSalesModal(false)}>
                    <div className="modal-container" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Recent Sales & Purchases</h2>
                            <button className="modal-close" onClick={() => setShowSalesModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Type</th>
                                        <th>Subtotal</th>
                                        <th>Total Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentEntries.length > 0 ? (
                                        recentEntries.map((entry, idx) => (
                                            <tr key={idx}>
                                                <td>{new Date(entry.entry_date).toLocaleDateString('en-GB')}</td>
                                                <td><span className={`badge ${entry.type.toLowerCase()}`}>{entry.type}</span></td>
                                                <td>{formatCurrency(entry.subtotal)}</td>
                                                <td><strong>{formatCurrency(entry.total_amount)}</strong></td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="4" className="text-center">No recent entries</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Products Modal */}
            {showProductsModal && (
                <div className="modal-backdrop" onClick={() => setShowProductsModal(false)}>
                    <div className="modal-container" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>All Products by Quantity</h2>
                            <button className="modal-close" onClick={() => setShowProductsModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Product Name</th>
                                        <th>Quantity Sold (kg)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productFlow.length > 0 ? (
                                        productFlow.map((product, idx) => (
                                            <tr key={idx}>
                                                <td>{idx + 1}</td>
                                                <td>{product.product_name}</td>
                                                <td><strong>{parseFloat(product.quantity).toFixed(2)} kg</strong></td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="3" className="text-center">No product data</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
