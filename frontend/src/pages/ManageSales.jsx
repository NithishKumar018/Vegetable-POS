import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { salesService } from '../services/salesService';
import { useToast } from '../context/ToastContext';
import Button from '../components/Common/Button';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/calculations';

const ManageSales = () => {
    const { showToast } = useToast();
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        loadSales();
    }, [search, filter]);

    const loadSales = async () => {
        try {
            setLoading(true);
            const response = await salesService.getAll({ search, filter });
            if (response.success) {
                setSales(response.data);
            }
        } catch (err) {
            showToast('Failed to load sales', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure? This will revert the pending amount.')) return;
        try {
            await salesService.delete(id);
            showToast('Sale deleted successfully!', 'success');
            loadSales();
        } catch (err) {
            showToast(err.response?.data?.message || 'Delete failed', 'error');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1>Manage Sales</h1>
                <Button onClick={() => navigate('/sales')} icon="fas fa-plus">New Sale</Button>
            </div>

            <div className="card">
                <div className="flex gap-2 mb-3">
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <select className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <option value="">All</option>
                        <option value="today">Today</option>
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                    </select>
                </div>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Invoice</th>
                                <th>Customer</th>
                                <th>Total Amount</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5">
                                        <div className="flex justify-center py-8">
                                            <LoadingSpinner />
                                        </div>
                                    </td>
                                </tr>
                            ) : sales.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-secondary">
                                        No sales found.
                                    </td>
                                </tr>
                            ) : (
                                sales.map((sale) => (
                                    <tr key={sale.id} onClick={() => navigate(`/invoice/${sale.id}`)} style={{ cursor: 'pointer' }}>
                                        <td>{formatDate(sale.date)}</td>
                                        <td><strong>{sale.invoice_number}</strong></td>
                                        <td>{sale.customer_name}</td>
                                        <td>{formatCurrency(sale.total_amount)}</td>
                                        <td onClick={(e) => e.stopPropagation()}>
                                            <Button size="sm" variant="secondary" onClick={() => navigate(`/sales/${sale.id}/edit`)} icon="fas fa-edit">Edit</Button>
                                            {' '}
                                            <Button size="sm" variant="danger" onClick={() => handleDelete(sale.id)} icon="fas fa-trash">Delete</Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageSales;
