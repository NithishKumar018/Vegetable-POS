
import React, { useEffect, useState } from 'react';
import { purchaseService } from '../services/purchaseService';
import { formatDate, formatCurrency } from '../utils/calculations';
import LoadingSpinner from './Common/LoadingSpinner';
import Button from './Common/Button';

const PurchaseDetailsModal = ({ purchaseId, onClose }) => {
    const [purchase, setPurchase] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (purchaseId) {
            loadPurchaseDetails();
        }
    }, [purchaseId]);

    const loadPurchaseDetails = async () => {
        try {
            setLoading(true);
            const response = await purchaseService.getById(purchaseId);
            if (response.success) {
                setPurchase(response.data);
            } else {
                setError('Failed to load purchase details');
            }
        } catch (err) {
            setError('Error loading purchase details');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (!purchaseId) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px' }}>

                {/* Header */}
                <div className="modal-header">
                    <h2 className="modal-title">Purchase Details</h2>
                    <button onClick={onClose} className="modal-close">
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Content */}
                <div className="modal-body">
                    {loading ? (
                        <div className="loading-container">
                            <LoadingSpinner />
                        </div>
                    ) : error ? (
                        <div className="text-center text-danger p-4">{error}</div>
                    ) : purchase ? (
                        <div id="print-area">
                            {/* Invoice Header Info */}
                            <div className="flex justify-between mb-4">
                                <div>
                                    <h4 className="text-muted uppercase" style={{ fontSize: '0.85rem', letterSpacing: '0.05em' }}>Supplier</h4>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{purchase.supplier_name}</div>
                                    <div className="text-muted">{purchase.supplier_contact}</div>
                                </div>
                                <div className="text-right">
                                    <h4 className="text-muted uppercase" style={{ fontSize: '0.85rem', letterSpacing: '0.05em' }}>Invoice Info</h4>
                                    <div><span style={{ fontWeight: 500 }}>Invoice #:</span> {purchase.invoice_number}</div>
                                    <div><span style={{ fontWeight: 500 }}>Date:</span> {formatDate(purchase.date)}</div>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="table-container mb-4">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Item</th>
                                            <th className="text-right">Rate</th>
                                            <th className="text-right">Bags</th>
                                            <th className="text-right">Qty (Kg)</th>
                                            <th className="text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {purchase.items && purchase.items.map((item, index) => (
                                            <tr key={index}>
                                                <td style={{ fontWeight: 500 }}>{item.name_english || item.name_tamil}</td>
                                                <td className="text-right text-muted">{formatCurrency(item.rate)}</td>
                                                <td className="text-right text-muted">{item.bags}</td>
                                                <td className="text-right text-muted">{item.quantity}</td>
                                                <td className="text-right" style={{ fontWeight: 600 }}>{formatCurrency(item.amount)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Totals */}
                            <div className="flex justify-between" style={{ justifyContent: 'flex-end' }}>
                                <div style={{ width: '300px', background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--border-radius)' }}>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-muted">Subtotal:</span>
                                        <span style={{ fontWeight: 500 }}>{formatCurrency(purchase.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-muted">Transport:</span>
                                        <span style={{ fontWeight: 500 }}>{formatCurrency(purchase.transport_charges)}</span>
                                    </div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-muted">Wages:</span>
                                        <span style={{ fontWeight: 500 }}>{formatCurrency(purchase.wages)}</span>
                                    </div>
                                    <div className="flex justify-between mb-2" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                                        <span className="text-muted">Old Pending:</span>
                                        <span style={{ fontWeight: 500 }}>{formatCurrency(purchase.old_pending)}</span>
                                    </div>
                                    <div className="flex justify-between" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                                        <span>Total:</span>
                                        <span className="text-primary">{formatCurrency(purchase.total_amount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Footer */}
                <div className="modal-footer">
                    <Button variant="secondary" onClick={handlePrint} icon="fas fa-print">Print</Button>
                    <Button variant="primary" onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
};

export default PurchaseDetailsModal;
