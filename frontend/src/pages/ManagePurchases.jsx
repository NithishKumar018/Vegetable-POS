import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { purchaseService } from '../services/purchaseService';
import { useToast } from '../context/ToastContext';
import Button from '../components/Common/Button';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/calculations';
import PurchaseDetailsModal from '../components/PurchaseDetailsModal';

const ManagePurchases = () => {
    const { showToast } = useToast();
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('');
    const [selectedPurchaseId, setSelectedPurchaseId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        loadPurchases();
    }, [search, filter]);

    const loadPurchases = async () => {
        try {
            setLoading(true);
            const response = await purchaseService.getAll({ search, filter });
            if (response.success) {
                setPurchases(response.data);
            }
        } catch (err) {
            showToast('Failed to load purchases', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this purchase?')) return;
        try {
            await purchaseService.delete(id);
            showToast('Purchase deleted successfully!', 'success');
            loadPurchases();
        } catch (err) {
            showToast(err.response?.data?.message || 'Delete failed', 'error');
        }
    };

    const handleRowClick = (id) => {
        setSelectedPurchaseId(id);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedPurchaseId(null);
    };

    const handleEdit = (id, e) => {
        e.stopPropagation();
        navigate(`/purchases/${id}/edit`);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1>Manage Purchases</h1>
                <Button onClick={() => navigate('/purchases')} icon="fas fa-plus">New Purchase</Button>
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
                                <th>Supplier</th>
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
                            ) : purchases.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-secondary">
                                        No purchases found.
                                    </td>
                                </tr>
                            ) : (
                                purchases.map((purchase) => (
                                    <tr
                                        key={purchase.id}
                                        onClick={() => handleRowClick(purchase.id)}
                                        className="cursor-pointer hover:bg-gray-50 transition-colors"
                                    >
                                        <td>{formatDate(purchase.date)}</td>
                                        <td><strong>{purchase.invoice_number}</strong></td>
                                        <td>{purchase.supplier_name}</td>
                                        <td>{formatCurrency(purchase.total_amount)}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant="secondary" onClick={(e) => handleEdit(purchase.id, e)} icon="fas fa-edit">Edit</Button>
                                                <Button size="sm" variant="danger" onClick={(e) => handleDelete(purchase.id, e)} icon="fas fa-trash">Delete</Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <PurchaseDetailsModal
                    purchaseId={selectedPurchaseId}
                    onClose={handleCloseModal}
                />
            )}
        </div>
    );
};

export default ManagePurchases;
