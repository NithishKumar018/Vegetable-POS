import React, { useState, useEffect } from 'react';
import { customerService } from '../services/customerService';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Common/Modal';
import Button from '../components/Common/Button';
import FormInput from '../components/Common/FormInput';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorMessage from '../components/Common/ErrorMessage';
import { formatCurrency } from '../utils/calculations';

const Customers = () => {
    const { showToast } = useToast();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [formData, setFormData] = useState({ name: '', pending_amount: 0 });

    useEffect(() => {
        loadCustomers();
    }, [search]);

    const loadCustomers = async () => {
        try {
            setLoading(true);
            const response = await customerService.getAll(search);
            if (response.success) {
                setCustomers(response.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load customers');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCustomer) {
                await customerService.update(editingCustomer.id, formData);
            } else {
                await customerService.create(formData);
            }
            setShowModal(false);
            setFormData({ name: '', pending_amount: 0 });
            setEditingCustomer(null);
            showToast(editingCustomer ? 'Customer updated successfully!' : 'Customer created successfully!', 'success');
            loadCustomers();
        } catch (err) {
            showToast(err.response?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleEdit = (customer) => {
        setEditingCustomer(customer);
        setFormData({
            name: customer.name,
            pending_amount: customer.pending_amount || 0
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this customer?')) return;
        try {
            await customerService.delete(id);
            showToast('Customer deleted successfully!', 'success');
            loadCustomers();
        } catch (err) {
            showToast(err.response?.data?.message || 'Delete failed', 'error');
        }
    };

    const handleAdd = () => {
        setEditingCustomer(null);
        setFormData({ name: '', pending_amount: 0 });
        setShowModal(true);
    };

    const handleRowClick = (customer) => {
        setSelectedCustomer(customer);
        setShowDetailsModal(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1>Manage Customers</h1>
                <Button onClick={handleAdd} icon="fas fa-plus">Add Customer</Button>
            </div>

            {error && <ErrorMessage message={error} onRetry={loadCustomers} />}

            <div className="card">
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search customers..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Customer Name</th>
                                <th>Pending Amount</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="3">
                                        <div className="flex justify-center py-8">
                                            <LoadingSpinner />
                                        </div>
                                    </td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="text-center py-8 text-secondary">
                                        No customers found.
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer) => (
                                    <tr key={customer.id} onClick={() => handleRowClick(customer)} style={{ cursor: 'pointer' }}>
                                        <td><strong>{customer.name}</strong></td>
                                        <td className={customer.pending_amount > 0 ? 'text-danger' : 'text-success'}>
                                            {formatCurrency(customer.pending_amount)}
                                        </td>
                                        <td onClick={(e) => e.stopPropagation()}>
                                            <Button size="sm" variant="secondary" onClick={() => handleEdit(customer)} icon="fas fa-edit">Edit</Button>
                                            {' '}
                                            <Button size="sm" variant="danger" onClick={() => handleDelete(customer.id)} icon="fas fa-trash">Delete</Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Total Pending Amount */}
                {customers.length > 0 && (
                    <div style={{
                        marginTop: '1.5rem',
                        padding: '1.25rem',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        borderRadius: '12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        color: 'white',
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <i className="fas fa-wallet" style={{ fontSize: '1.5rem' }}></i>
                            <span style={{ fontSize: '1.125rem', fontWeight: 600 }}>
                                Total Pending Amount
                                {search && <span style={{ fontSize: '0.875rem', opacity: 0.9, marginLeft: '0.5rem' }}>(Filtered)</span>}
                            </span>
                        </div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>
                            {formatCurrency(customers.reduce((sum, customer) => sum + parseFloat(customer.pending_amount || 0), 0))}
                        </div>
                    </div>
                )}
            </div>

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingCustomer ? 'Edit Customer' : 'Add Customer'}>
                <form onSubmit={handleSubmit}>
                    <FormInput
                        label="Customer Name"
                        name="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value.toUpperCase() })}
                        required
                        placeholder="Enter customer name (will be converted to UPPERCASE)"
                    />
                    {editingCustomer && (
                        <FormInput
                            label="Pending Amount"
                            name="pending_amount"
                            type="number"
                            step="0.01"
                            value={formData.pending_amount}
                            onChange={(e) => setFormData({ ...formData, pending_amount: e.target.value })}
                            placeholder="Enter pending amount"
                        />
                    )}
                    <div className="modal-footer">
                        <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit">{editingCustomer ? 'Update' : 'Create'}</Button>
                    </div>
                </form>
            </Modal>

            {/* Customer Details Modal */}
            {showDetailsModal && selectedCustomer && (
                <div className="modal-backdrop" onClick={() => setShowDetailsModal(false)} style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999
                }}>
                    <div onClick={(e) => e.stopPropagation()} style={{
                        background: 'white',
                        borderRadius: '20px',
                        padding: '2rem',
                        maxWidth: '500px',
                        width: '90%',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                        animation: 'slideUp 0.3s ease'
                    }}>
                        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1rem',
                                fontSize: '2.5rem',
                                color: 'white'
                            }}>
                                <i className="fas fa-user"></i>
                            </div>
                            <h2 style={{ margin: 0, fontSize: '1.75rem', color: '#111827' }}>
                                {selectedCustomer.name}
                            </h2>
                        </div>

                        <div style={{
                            background: selectedCustomer.pending_amount > 0 ? '#fef2f2' : '#f0fdf4',
                            borderRadius: '12px',
                            padding: '1.5rem',
                            textAlign: 'center',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem', fontWeight: 600 }}>
                                PENDING AMOUNT
                            </div>
                            <div style={{
                                fontSize: '2.5rem',
                                fontWeight: 800,
                                color: selectedCustomer.pending_amount > 0 ? '#dc2626' : '#059669'
                            }}>
                                {formatCurrency(selectedCustomer.pending_amount)}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#9ca3af', marginTop: '0.5rem' }}>
                                {selectedCustomer.pending_amount > 0 ? 'Amount Due' : 'No Pending Amount'}
                            </div>
                        </div>

                        <button
                            onClick={() => setShowDetailsModal(false)}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '1rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'transform 0.2s'
                            }}
                            onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Customers;
