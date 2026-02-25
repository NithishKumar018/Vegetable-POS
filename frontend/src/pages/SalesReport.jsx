import React, { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import Button from '../components/Common/Button';
import { formatCurrency } from '../utils/calculations';
import api from '../services/api';

const SalesReport = () => {
    const [loading, setLoading] = useState(true);
    const [reportData, setReportData] = useState([]);
    const [dateRange, setDateRange] = useState({
        start: '',
        end: ''
    });

    const { showToast } = useToast();

    // Initialize with last 30 days
    useEffect(() => {
        const today = new Date();
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(today.getDate() - 30);

        setDateRange({
            start: thirtyDaysAgo.toISOString().split('T')[0],
            end: today.toISOString().split('T')[0]
        });
    }, []);

    const fetchReport = async () => {
        if (!dateRange.start || !dateRange.end) return;

        try {
            setLoading(true);
            const response = await api.get('/reports/product-performance', {
                params: {
                    startDate: dateRange.start,
                    endDate: dateRange.end
                }
            });

            if (response.data.success) {
                setReportData(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching report:', error);
            showToast('Failed to load report data', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Fetch when date range changes
    useEffect(() => {
        if (dateRange.start && dateRange.end) {
            fetchReport();
        }
    }, [dateRange.start, dateRange.end]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchReport();
    };

    // Calculate totals
    const totalSales = reportData.reduce((sum, item) => sum + item.sales_amt, 0);
    const totalPurchases = reportData.reduce((sum, item) => sum + item.purchase_amt, 0);
    const totalProfit = totalSales - totalPurchases;

    if (loading && !reportData.length) return (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
            <LoadingSpinner />
        </div>
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1>Sales & Profit Report</h1>
            </div>

            {/* Summary Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                <div className="card" style={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    color: 'white',
                    padding: '1.5rem',
                    border: 'none'
                }}>
                    <div style={{ opacity: 0.9, fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Sales</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{formatCurrency(totalSales)}</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '0.5rem' }}>
                        {reportData.reduce((sum, item) => sum + item.sales_qty, 0).toFixed(2)} kgs sold
                    </div>
                </div>

                <div className="card" style={{
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: 'white',
                    padding: '1.5rem',
                    border: 'none'
                }}>
                    <div style={{ opacity: 0.9, fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Purchases</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{formatCurrency(totalPurchases)}</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '0.5rem' }}>
                        {reportData.reduce((sum, item) => sum + item.purchase_qty, 0).toFixed(2)} kgs purchased
                    </div>
                </div>

                <div className="card" style={{
                    background: totalProfit >= 0 ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: 'white',
                    padding: '1.5rem',
                    border: 'none'
                }}>
                    <div style={{ opacity: 0.9, fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Net Profit / Loss</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{formatCurrency(totalProfit)}</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '0.5rem' }}>
                        {totalProfit >= 0 ? 'Net Profit' : 'Net Loss'}
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Detailed Breakdown</h3>
                    <form onSubmit={handleSearch} className="flex gap-2 items-center">
                        <div className="flex items-center gap-2">
                            <input
                                type="date"
                                value={dateRange.start}
                                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                className="form-input"
                                style={{ width: 'auto' }}
                            />
                            <span style={{ color: 'var(--text-secondary)' }}>to</span>
                            <input
                                type="date"
                                value={dateRange.end}
                                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                className="form-input"
                                style={{ width: 'auto' }}
                            />
                        </div>
                        <Button type="submit" icon="fas fa-filter">Filter</Button>
                        <Button
                            type="button"
                            icon="fas fa-print"
                            onClick={() => window.print()}
                            variant="secondary"
                        >
                            Print
                        </Button>
                    </form>
                </div>

                {/* Table Section */}
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th style={{ width: '25%' }}>Product</th>
                                <th className="text-right" style={{ width: '12%' }}>Purchase Qty</th>
                                <th className="text-right" style={{ width: '15%' }}>Purchase Amt</th>
                                <th className="text-right" style={{ width: '12%' }}>Sell Qty</th>
                                <th className="text-right" style={{ width: '15%' }}>Sell Amt</th>
                                <th className="text-right" style={{ width: '21%' }}>Profit / Loss</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center p-8 text-muted" style={{ padding: '3rem' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                            <i className="fas fa-box-open" style={{ fontSize: '2rem', color: 'var(--gray-300)' }}></i>
                                            <span>No data found for the selected period</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                reportData.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.product_name}</div>
                                        </td>
                                        <td className="text-right text-muted">{item.purchase_qty.toFixed(2)}</td>
                                        <td className="text-right text-muted">{formatCurrency(item.purchase_amt)}</td>
                                        <td className="text-right text-muted">{item.sales_qty.toFixed(2)}</td>
                                        <td className="text-right text-muted">{formatCurrency(item.sales_amt)}</td>
                                        <td className="text-right">
                                            <span
                                                className={item.profit >= 0 ? 'text-success' : 'text-danger'}
                                                style={{
                                                    fontWeight: 'bold',
                                                    background: item.profit >= 0 ? '#ecfdf5' : '#fef2f2',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '20px',
                                                    fontSize: '0.85rem'
                                                }}
                                            >
                                                {formatCurrency(item.profit)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        {reportData.length > 0 && (
                            <tfoot>
                                <tr style={{ backgroundColor: 'var(--gray-50)', fontWeight: 'bold' }}>
                                    <td style={{ padding: '1rem' }}>Total</td>
                                    <td className="text-right">
                                        {reportData.reduce((sum, item) => sum + item.purchase_qty, 0).toFixed(2)}
                                    </td>
                                    <td className="text-right">
                                        {formatCurrency(totalPurchases)}
                                    </td>
                                    <td className="text-right">
                                        {reportData.reduce((sum, item) => sum + item.sales_qty, 0).toFixed(2)}
                                    </td>
                                    <td className="text-right">
                                        {formatCurrency(totalSales)}
                                    </td>
                                    <td className="text-right">
                                        <span className={totalProfit >= 0 ? 'text-success' : 'text-danger'} style={{ fontSize: '1.1rem' }}>
                                            {formatCurrency(totalProfit)}
                                        </span>
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SalesReport;
