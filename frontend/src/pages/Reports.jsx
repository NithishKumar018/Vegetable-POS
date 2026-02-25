import React, { useState } from 'react';
import { reportService } from '../services/dashboardService';
import { useToast } from '../context/ToastContext';
import Button from '../components/Common/Button';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/calculations';

const Reports = () => {
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState('today-sales');
    const [loading, setLoading] = useState(false);
    const [todaySalesData, setTodaySalesData] = useState(null);
    const [profitLossData, setProfitLossData] = useState(null);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        month: ''
    });

    const loadTodaySales = async () => {
        try {
            setLoading(true);
            const res = await reportService.getTodaySales();
            if (res.success) {
                setTodaySalesData(res.data);
            }
        } catch (err) {
            showToast('Failed to load report', 'error');
        } finally {
            setLoading(false);
        }
    };

    const loadProfitLoss = async () => {
        try {
            setLoading(true);
            const res = await reportService.getProfitLoss(filters);
            console.log('Profit Loss Response:', res);
            if (res.success) {
                console.log('Profit Loss Data:', res.data);
                setProfitLossData(res.data);
            }
        } catch (err) {
            console.error('Profit Loss Error:', err);
            showToast('Failed to load report', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'today-sales' && !todaySalesData) {
            loadTodaySales();
        } else if (tab === 'profit-loss' && !profitLossData) {
            loadProfitLoss();
        }
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: '#111827',
                    marginBottom: '0.5rem'
                }}>
                    📊 Reports & Analytics
                </h1>
                <p style={{ color: '#6b7280', fontSize: '1rem' }}>
                    View detailed sales and profit/loss reports
                </p>
            </div>

            {/* Modern Tab Navigation */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '2rem',
                background: 'white',
                padding: '0.5rem',
                borderRadius: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>
                <button
                    onClick={() => handleTabChange('today-sales')}
                    style={{
                        flex: 1,
                        padding: '1rem 1.5rem',
                        border: 'none',
                        borderRadius: '12px',
                        background: activeTab === 'today-sales'
                            ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                            : 'transparent',
                        color: activeTab === 'today-sales' ? 'white' : '#6b7280',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <i className="fas fa-calendar-day"></i>
                    Today's Sales Report
                </button>
                <button
                    onClick={() => handleTabChange('profit-loss')}
                    style={{
                        flex: 1,
                        padding: '1rem 1.5rem',
                        border: 'none',
                        borderRadius: '12px',
                        background: activeTab === 'profit-loss'
                            ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                            : 'transparent',
                        color: activeTab === 'profit-loss' ? 'white' : '#6b7280',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <i className="fas fa-chart-line"></i>
                    Profit & Loss Report
                </button>
            </div>

            {loading && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                    <LoadingSpinner />
                </div>
            )}

            {/* Today Sales Tab */}
            {activeTab === 'today-sales' && todaySalesData && !loading && (
                <div className="card" style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '2rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '2rem'
                    }}>
                        <div>
                            <h2 style={{
                                fontSize: '1.5rem',
                                fontWeight: 700,
                                color: '#111827',
                                margin: 0
                            }}>
                                Today's Sales Report
                            </h2>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                                {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                        <Button onClick={loadTodaySales} icon="fas fa-sync" variant="secondary">
                            Refresh
                        </Button>
                    </div>

                    {/* Summary Card */}
                    <div style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        color: 'white',
                        marginBottom: '2rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '0.25rem' }}>
                                TOTAL SALES TODAY
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>
                                {formatCurrency(todaySalesData.totalSubtotal)}
                            </div>
                        </div>
                        <div style={{ fontSize: '3rem', opacity: 0.3 }}>
                            <i className="fas fa-receipt"></i>
                        </div>
                    </div>

                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Customer</th>
                                    <th className="text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {todaySalesData.sales.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                                            <i className="fas fa-inbox" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block' }}></i>
                                            No sales recorded today
                                        </td>
                                    </tr>
                                ) : (
                                    todaySalesData.sales.map((sale) => (
                                        <tr key={sale.id}>
                                            <td>
                                                <span style={{
                                                    fontWeight: 600,
                                                    color: '#3b82f6',
                                                    fontFamily: 'monospace'
                                                }}>
                                                    {sale.invoice_number}
                                                </span>
                                            </td>
                                            <td><strong>{sale.customer_name}</strong></td>
                                            <td className="text-right" style={{ fontWeight: 600 }}>
                                                {formatCurrency(sale.subtotal)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                            {todaySalesData.sales.length > 0 && (
                                <tfoot>
                                    <tr style={{ background: '#f9fafb', fontWeight: 700 }}>
                                        <td colSpan="2">TOTAL</td>
                                        <td className="text-right" style={{ fontSize: '1.125rem', color: '#059669' }}>
                                            {formatCurrency(todaySalesData.totalSubtotal)}
                                        </td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            )}

            {/* Profit & Loss Tab */}
            {activeTab === 'profit-loss' && !loading && (
                <div className="card" style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '2rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                }}>
                    <h2 style={{
                        fontSize: '1.5rem',
                        fontWeight: 700,
                        color: '#111827',
                        marginBottom: '1.5rem'
                    }}>
                        Profit & Loss Report
                    </h2>

                    {/* Filters - Hidden when printing */}
                    <div className="no-print" style={{
                        background: '#f9fafb',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        marginBottom: '2rem'
                    }}>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '1rem',
                            marginBottom: '1rem'
                        }}>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.875rem',
                                    fontWeight: 600,
                                    color: '#374151',
                                    marginBottom: '0.5rem'
                                }}>
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={filters.startDate}
                                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.875rem',
                                    fontWeight: 600,
                                    color: '#374151',
                                    marginBottom: '0.5rem'
                                }}>
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={filters.endDate}
                                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.875rem',
                                    fontWeight: 600,
                                    color: '#374151',
                                    marginBottom: '0.5rem'
                                }}>
                                    Or Select Month
                                </label>
                                <input
                                    type="month"
                                    className="form-input"
                                    value={filters.month}
                                    onChange={(e) => setFilters({ ...filters, month: e.target.value })}
                                />
                            </div>
                        </div>
                        <Button onClick={loadProfitLoss} icon="fas fa-search" style={{ width: '100%' }}>
                            Generate Report
                        </Button>
                    </div>

                    {/* Results - Detailed Table */}
                    {profitLossData && (
                        <div id="profit-loss-print-area">
                            {/* Print Header - Only visible when printing */}
                            <div className="print-only" style={{ display: 'none', marginBottom: '2rem', textAlign: 'center' }}>
                                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Profit & Loss Report</h2>
                                <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280' }}>
                                    {filters.month ?
                                        new Date(filters.month + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) :
                                        filters.startDate && filters.endDate ?
                                            `${new Date(filters.startDate).toLocaleDateString('en-GB')} to ${new Date(filters.endDate).toLocaleDateString('en-GB')}` :
                                            new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                                </p>
                            </div>

                            {/* Print Button */}
                            <div className="no-print" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <Button onClick={() => window.print()} icon="fas fa-print" variant="secondary">
                                    Print Report
                                </Button>
                            </div>

                            {/* Detailed Table */}
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th className="text-right">Sales Total</th>
                                            <th className="text-right">Purchase Total</th>
                                            <th className="text-right">Profit</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {!profitLossData.dailyData || profitLossData.dailyData.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                                                    <i className="fas fa-inbox" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block' }}></i>
                                                    No data available for the selected period
                                                </td>
                                            </tr>
                                        ) : (
                                            profitLossData.dailyData.map((row, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ fontWeight: 600 }}>
                                                        {new Date(row.date).toLocaleDateString('en-GB', {
                                                            weekday: 'short',
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </td>
                                                    <td className="text-right" style={{ color: '#3b82f6', fontWeight: 600 }}>
                                                        {formatCurrency(row.sales)}
                                                    </td>
                                                    <td className="text-right" style={{ color: '#f59e0b', fontWeight: 600 }}>
                                                        {formatCurrency(row.purchases)}
                                                    </td>
                                                    <td className="text-right" style={{
                                                        fontWeight: 700,
                                                        color: row.profit >= 0 ? '#10b981' : '#ef4444'
                                                    }}>
                                                        {formatCurrency(row.profit)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                    {profitLossData.dailyData && profitLossData.dailyData.length > 0 && (
                                        <tfoot>
                                            <tr style={{
                                                background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                                                fontWeight: 800,
                                                fontSize: '1.125rem'
                                            }}>
                                                <td style={{ padding: '1rem' }}>TOTAL</td>
                                                <td className="text-right" style={{ color: '#3b82f6', padding: '1rem' }}>
                                                    {formatCurrency(profitLossData.totalSales)}
                                                </td>
                                                <td className="text-right" style={{ color: '#f59e0b', padding: '1rem' }}>
                                                    {formatCurrency(profitLossData.totalPurchases)}
                                                </td>
                                                <td className="text-right" style={{
                                                    color: profitLossData.isProfitable ? '#10b981' : '#ef4444',
                                                    padding: '1rem'
                                                }}>
                                                    {formatCurrency(profitLossData.profitLoss)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    )}
                                </table>
                            </div>

                            {/* Summary Cards - No Print */}
                            <div className="no-print" style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: '1rem',
                                marginTop: '2rem'
                            }}>
                                <div style={{
                                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                    borderRadius: '12px',
                                    padding: '1.25rem',
                                    color: 'white',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.9, marginBottom: '0.5rem' }}>TOTAL SALES</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatCurrency(profitLossData.totalSales)}</div>
                                </div>
                                <div style={{
                                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                    borderRadius: '12px',
                                    padding: '1.25rem',
                                    color: 'white',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.9, marginBottom: '0.5rem' }}>TOTAL PURCHASES</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatCurrency(profitLossData.totalPurchases)}</div>
                                </div>
                                <div style={{
                                    background: profitLossData.isProfitable
                                        ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                                        : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                    borderRadius: '12px',
                                    padding: '1.25rem',
                                    color: 'white',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.9, marginBottom: '0.5rem' }}>
                                        NET {profitLossData.isProfitable ? 'PROFIT' : 'LOSS'}
                                    </div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatCurrency(Math.abs(profitLossData.profitLoss))}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Reports;
