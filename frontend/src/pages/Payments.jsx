import React, { useState, useEffect } from 'react';
import { paymentService } from '../services/paymentService';
import { customerService } from '../services/customerService';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Common/Modal';
import Button from '../components/Common/Button';
import FormInput from '../components/Common/FormInput';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { formatCurrency, formatDate, formatDateForInput } from '../utils/calculations';

const Payments = () => {
    const { showToast } = useToast();
    const [payments, setPayments] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingPayment, setEditingPayment] = useState(null);
    const [formData, setFormData] = useState({
        customer_id: '',
        date: formatDateForInput(new Date()),
        paid_amount: '',
        discount: 0
    });
    const [selectedCustomerPending, setSelectedCustomerPending] = useState(0);

    useEffect(() => {
        loadData();
    }, [search]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [paymentsRes, customersRes] = await Promise.all([
                paymentService.getAll(search),
                customerService.getAll()
            ]);
            if (paymentsRes.success) setPayments(paymentsRes.data);
            if (customersRes.success) setCustomers(customersRes.data);
        } catch (err) {
            showToast('Failed to load data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCustomerChange = async (customerId) => {
        setFormData({ ...formData, customer_id: customerId });
        if (customerId) {
            try {
                const res = await customerService.getById(customerId);
                if (res.success) {
                    setSelectedCustomerPending(res.data.pending_amount);
                }
            } catch (err) {
                console.error('Failed to get customer pending');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingPayment) {
                await paymentService.update(editingPayment.id, formData);
            } else {
                await paymentService.create(formData);
            }
            setShowModal(false);
            setFormData({ customer_id: '', date: formatDateForInput(new Date()), paid_amount: '', discount: 0 });
            setEditingPayment(null);
            setSelectedCustomerPending(0);
            showToast(editingPayment ? 'Payment updated successfully!' : 'Payment recorded successfully!', 'success');
            loadData();
        } catch (err) {
            showToast(err.response?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleEdit = async (payment) => {
        setEditingPayment(payment);
        setFormData({
            customer_id: payment.customer_id,
            date: formatDateForInput(payment.date),
            paid_amount: payment.paid_amount,
            discount: payment.discount
        });
        setSelectedCustomerPending(payment.old_pending);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure? This will revert the pending amount.')) return;
        try {
            await paymentService.delete(id);
            showToast('Payment deleted successfully!', 'success');
            loadData();
        } catch (err) {
            showToast(err.response?.data?.message || 'Delete failed', 'error');
        }
    };

    const handleAdd = () => {
        setEditingPayment(null);
        setFormData({ customer_id: '', date: formatDateForInput(new Date()), paid_amount: '', discount: 0 });
        setSelectedCustomerPending(0);
        setShowModal(true);
    };

    if (loading) return <LoadingSpinner />;

    const newPending = selectedCustomerPending - parseFloat(formData.paid_amount || 0) - parseFloat(formData.discount || 0);

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1>Manage Payments</h1>
                <Button onClick={handleAdd} icon="fas fa-plus">Add Payment</Button>
            </div>

            <div className="card">
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search by customer name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Paid Amount</th>
                                <th>Discount</th>
                                <th>Current Pending</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((payment) => (
                                <tr key={payment.id}>
                                    <td>{formatDate(payment.date)}</td>
                                    <td>{payment.customer_name}</td>
                                    <td>{formatCurrency(payment.paid_amount)}</td>
                                    <td>{formatCurrency(payment.discount)}</td>
                                    <td className={payment.current_pending > 0 ? 'text-danger' : 'text-success'}>
                                        {formatCurrency(payment.current_pending)}
                                    </td>
                                    <td>
                                        <Button size="sm" variant="secondary" onClick={() => handleEdit(payment)} icon="fas fa-edit">Edit</Button>
                                        {' '}
                                        <Button size="sm" variant="danger" onClick={() => handleDelete(payment.id)} icon="fas fa-trash">Delete</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingPayment ? 'Edit Payment' : 'Add Payment'}>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Customer</label>
                        <select
                            className="form-select"
                            value={formData.customer_id}
                            onChange={(e) => handleCustomerChange(e.target.value)}
                            required
                        >
                            <option value="">Select Customer</option>
                            {customers.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    <FormInput
                        label="Date"
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                    />

                    <div className="alert alert-info">
                        <strong>Current Pending:</strong> {formatCurrency(selectedCustomerPending)}
                    </div>

                    <FormInput
                        label="Paid Amount"
                        type="number"
                        name="paid_amount"
                        value={formData.paid_amount}
                        onChange={(e) => setFormData({ ...formData, paid_amount: e.target.value })}
                        step="0.01"
                        required
                    />

                    <FormInput
                        label="Discount"
                        type="number"
                        name="discount"
                        value={formData.discount}
                        onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                        step="0.01"
                    />

                    <div className="alert alert-success">
                        <strong>New Pending:</strong> {formatCurrency(newPending)}
                    </div>

                    <div className="modal-footer">
                        <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit">{editingPayment ? 'Update' : 'Save'}</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Payments;
