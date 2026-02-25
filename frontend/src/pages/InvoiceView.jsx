import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { salesService } from '../services/salesService';
import { useToast } from '../context/ToastContext';
import Button from '../components/Common/Button';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/calculations';
import { downloadInvoiceAsImage } from '../utils/invoiceGenerator';
import config from '../config';
import './InvoiceView.css';

const InvoiceView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [sale, setSale] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSale();
    }, [id]);

    const loadSale = async () => {
        try {
            setLoading(true);
            const res = await salesService.getById(id);
            if (res.success) {
                setSale(res.data);
            }
        } catch (err) {
            showToast('Failed to load invoice', 'error');
            navigate('/manage-sales');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        try {
            await downloadInvoiceAsImage('invoice-content', `invoice-${sale.customer_name.toUpperCase()}`);
            showToast('Invoice downloaded successfully!', 'success');
        } catch (err) {
            showToast('Failed to download invoice', 'error');
        }
    };

    if (loading) return <LoadingSpinner />;
    if (!sale) return null;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="invoice-view-page">
            <div className="invoice-actions">
                <Button variant="secondary" onClick={() => navigate('/manage-sales')} icon="fas fa-arrow-left">
                    Back
                </Button>
                <Button variant="secondary" onClick={handlePrint} icon="fas fa-print">
                    Print
                </Button>
                <Button onClick={handleDownload} icon="fas fa-download">
                    Download JPG
                </Button>
            </div>

            <div id="invoice-content" className="invoice-container">
                {/* Company Logo */}
                <div className="invoice-logo">
                    <img src={`${config.IMAGE_URL}/uploads/jj_invoice.png`} alt="JJ Traders Logo" className="logo-image" />
                </div>

                <div className="invoice-header">
                    <h1>JJ TRADERS</h1>
                    <h5>பாவூர்சத்திரம் - 627808</h5>
                    <h5>செல்: 6382449294</h5>
                </div>

                <hr className="invoice-divider" />

                <div className="invoice-meta">
                    <div>தேதி : {formatDate(sale.date)}</div>
                    <div>Invoice No: {sale.invoice_number}</div>
                </div>

                <div className="invoice-customer">
                    <p>பெயர்: <strong>{sale.customer_name.toUpperCase()}</strong></p>
                </div>

                <table className="invoice-table">
                    <thead>
                        <tr>
                            <th>விலை</th>
                            <th>பொருள்</th>
                            <th>எண்ணம்</th>
                            <th>எடை</th>
                            <th>தொகை</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sale.items.map((item, index) => (
                            <tr key={index}>
                                <td>₹{item.rate}</td>
                                <td>
                                    {item.name_tamil || item.name_english}
                                    {item.bags != 1 && item.kg_values && (
                                        <div className="text-muted">{item.kg_values}</div>
                                    )}
                                </td>
                                <td>{item.bags}</td>
                                <td>{item.quantity}</td>
                                <td>₹{item.amount}</td>
                            </tr>
                        ))}

                        {sale.subtotal > 0 && (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'right' }}>மொத்தம்</td>
                                <td>₹{parseFloat(sale.subtotal).toFixed(2)}</td>
                            </tr>
                        )}

                        {sale.transport_charges > 0 && (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'right' }}>வாடகை</td>
                                <td>₹{parseFloat(sale.transport_charges).toFixed(2)}</td>
                            </tr>
                        )}

                        {sale.wages > 0 && (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'right' }}>கூலி</td>
                                <td>₹{parseFloat(sale.wages).toFixed(2)}</td>
                            </tr>
                        )}

                        {sale.old_pending > 0 && (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'right' }}>முன் பற்று</td>
                                <td>₹{parseFloat(sale.old_pending).toFixed(2)}</td>
                            </tr>
                        )}

                        {sale.total_amount > 0 && (
                            <tr className="grand-total-row">
                                <td colSpan="4" style={{ textAlign: 'right' }}><strong>மொத்த தொகை</strong></td>
                                <td><strong>₹{parseFloat(sale.total_amount).toFixed(2)}</strong></td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InvoiceView;
