import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { salesService } from '../services/salesService';
import { customerService } from '../services/customerService';
import { productService } from '../services/productService';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Common/Modal';
import Button from '../components/Common/Button';
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';
import { calculateBags, calculateQuantity, calculateAmount, calculateSubtotal, calculateTotal, formatDateForInput } from '../utils/calculations';
import './Sales.css';

const Sales = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [showProductModal, setShowProductModal] = useState(false);
    const [activeRowIndex, setActiveRowIndex] = useState(null);
    const [productSearch, setProductSearch] = useState('');

    const [formData, setFormData] = useState({
        date: formatDateForInput(new Date()),
        invoice_number: '',
        customer_id: '',
        old_pending: 0,
        transport_charges: 0,
        wages: 0,
        items: [{ product_id: '', product_name: '', rate: '', kg_values: '', bags: 0, quantity: 0, amount: 0 }]
    });

    useEffect(() => {
        loadInitialData();
    }, [id]);

    const loadInitialData = async () => {
        try {
            const [customersRes, productsRes] = await Promise.all([
                customerService.getAll(),
                productService.getAll()
            ]);

            if (customersRes.success) setCustomers(customersRes.data);
            if (productsRes.success) setProducts(productsRes.data);

            if (id) {
                // Edit mode
                const saleRes = await salesService.getById(id);
                if (saleRes.success) {
                    const sale = saleRes.data;
                    setFormData({
                        date: formatDateForInput(sale.date),
                        invoice_number: sale.invoice_number,
                        customer_id: sale.customer_id,
                        old_pending: sale.old_pending,
                        transport_charges: sale.transport_charges,
                        wages: sale.wages,
                        items: sale.items.map(item => ({
                            product_id: item.product_id,
                            product_name: item.name_english,
                            rate: item.rate,
                            kg_values: item.kg_values || '',
                            bags: item.bags,
                            quantity: item.quantity,
                            amount: item.amount
                        }))
                    });
                }
            } else {
                // New sale - get next invoice
                const invoiceRes = await salesService.getNextInvoice();
                if (invoiceRes.success) {
                    setFormData(prev => ({ ...prev, invoice_number: invoiceRes.data }));
                }
            }
        } catch (err) {
            showToast('Failed to load data', 'error');
        }
    };

    const handleCustomerChange = async (customerId) => {
        setFormData(prev => ({ ...prev, customer_id: customerId }));
        if (customerId) {
            try {
                const res = await customerService.getById(customerId);
                if (res.success) {
                    setFormData(prev => ({ ...prev, old_pending: res.data.pending_amount }));
                }
            } catch (err) {
                console.error('Failed to get customer pending');
            }
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;

        // Auto-complete product by shortform
        if (field === 'product_name') {
            const matchedProduct = products.find(p =>
                p.short_form.toLowerCase() === value.trim().toLowerCase()
            );
            if (matchedProduct) {
                newItems[index].product_id = matchedProduct.id;
                newItems[index].product_name = matchedProduct.name_english;
            }
        }

        // Auto-calculate based on field
        if (field === 'kg_values') {
            newItems[index].bags = calculateBags(value);
            newItems[index].quantity = calculateQuantity(value);
            // Recalculate amount when quantity changes from kg_values
            newItems[index].amount = calculateAmount(newItems[index].rate, newItems[index].quantity);
        }
        if (field === 'rate' || field === 'quantity') {
            // Use the updated values for calculation
            const rate = field === 'rate' ? value : newItems[index].rate;
            const quantity = field === 'quantity' ? value : newItems[index].quantity;
            newItems[index].amount = calculateAmount(rate, quantity);
        }

        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const handleProductSelect = (product, rowIndex) => {
        const newItems = [...formData.items];
        newItems[rowIndex].product_id = product.id;
        newItems[rowIndex].product_name = product.name_english;
        setFormData(prev => ({ ...prev, items: newItems }));
        setShowProductModal(false);
    };

    const addRow = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { product_id: '', product_name: '', rate: '', kg_values: '', bags: 0, quantity: 0, amount: 0 }]
        }));
    };

    const removeRow = (index) => {
        if (formData.items.length === 1) {
            showToast('At least one item is required', 'warning');
            return;
        }
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const openProductModal = (rowIndex) => {
        setActiveRowIndex(rowIndex);
        setProductSearch('');
        setShowProductModal(true);
    };

    // F10 key handler
    useKeyboardShortcut('F10', () => {
        if (activeRowIndex !== null || formData.items.length > 0) {
            openProductModal(activeRowIndex || 0);
        }
    }, [activeRowIndex]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const subtotal = calculateSubtotal(formData.items);
            const total = calculateTotal(subtotal, formData.transport_charges, formData.wages, formData.old_pending);

            const saleData = {
                ...formData,
                subtotal,
                total_amount: total,
                items: formData.items.map(item => ({
                    product_id: item.product_id,
                    rate: parseFloat(item.rate),
                    kg_values: item.kg_values,
                    bags: item.bags,
                    quantity: parseFloat(item.quantity),
                    amount: parseFloat(item.amount)
                }))
            };

            if (id) {
                await salesService.update(id, saleData);
            } else {
                await salesService.create(saleData);
            }

            showToast('Sale saved successfully!', 'success');
            navigate('/manage-sales');
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to save sale', 'error');
        } finally {
            setLoading(false);
        }
    };

    const subtotal = calculateSubtotal(formData.items);
    const total = calculateTotal(subtotal, formData.transport_charges, formData.wages, formData.old_pending);

    const filteredProducts = products.filter(p =>
        p.name_english.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.short_form.toLowerCase().includes(productSearch.toLowerCase())
    );

    // Navigation Refs
    const inputRefs = React.useRef({});

    const getFieldId = (section, index, field) => {
        if (section === 'header') return `field-${field}`;
        if (section === 'footer') return `field-${field}`;
        return `field-item-${index}-${field}`;
    };

    const registerRef = (el, id) => {
        if (el) inputRefs.current[id] = el;
    };

    const handleKeyDown = (e, currentId) => {
        // Special handling for kg_values Enter key
        if (currentId.includes('kg_values') && e.key === 'Enter') {
            e.preventDefault();
            const parts = currentId.split('-');
            const index = parseInt(parts[2]); // field-item-0-kg_values
            const currentValue = formData.items[index].kg_values;

            // If value exists and doesn't end with comma, append comma
            if (currentValue && !currentValue.toString().trim().endsWith(',')) {
                handleItemChange(index, 'kg_values', currentValue + ',');
                return;
            }
            // If already ends with comma (or empty), proceed to behavior below (focusNext)
        }

        if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            focusNext(currentId);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            focusPrev(currentId);
        }
    };

    const getFocusOrder = () => {
        const order = ['field-customer', 'field-old_pending']; // Skipping date and invoice for better flow, or include them? User asked default cursor on customer.
        // Let's include date but start searching from customer.
        // Full logical order:
        const fullOrder = ['field-date', 'field-customer', 'field-old_pending'];

        formData.items.forEach((_, index) => {
            fullOrder.push(
                `field-item-${index}-rate`,
                `field-item-${index}-product_name`,
                `field-item-${index}-kg_values`,
                `field-item-${index}-bags`,
                `field-item-${index}-quantity`
            );
        });

        fullOrder.push('field-transport_charges', 'field-wages', 'field-save-btn');
        return fullOrder;
    };

    const focusNext = (currentId) => {
        const order = getFocusOrder();
        const currentIndex = order.indexOf(currentId);
        if (currentIndex !== -1 && currentIndex < order.length - 1) {
            const nextId = order[currentIndex + 1];
            inputRefs.current[nextId]?.focus();
        }
    };

    const focusPrev = (currentId) => {
        const order = getFocusOrder();
        const currentIndex = order.indexOf(currentId);
        if (currentIndex > 0) {
            const prevId = order[currentIndex - 1];
            inputRefs.current[prevId]?.focus();
        }
    };

    return (
        <div className="sales-page">
            <h1>{id ? 'Edit Sale' : 'Sales Entry'}</h1>

            <form onSubmit={handleSubmit}>
                <div className="card">
                    <div className="sales-header">
                        <div className="form-group">
                            <label className="form-label">Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                required
                                ref={el => registerRef(el, 'field-date')}
                                onKeyDown={(e) => handleKeyDown(e, 'field-date')}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Invoice Number</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.invoice_number}
                                readOnly
                                tabIndex="-1"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Customer</label>
                            <select
                                className="form-select"
                                value={formData.customer_id}
                                onChange={(e) => handleCustomerChange(e.target.value)}
                                required
                                autoFocus
                                ref={el => registerRef(el, 'field-customer')}
                                onKeyDown={(e) => handleKeyDown(e, 'field-customer')}
                            >
                                <option value="">Select Customer</option>
                                {customers.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Pending Amount</label>
                            <input
                                type="number"
                                className="form-input"
                                value={formData.old_pending}
                                onChange={(e) => setFormData(prev => ({ ...prev, old_pending: parseFloat(e.target.value) || 0 }))}
                                step="0.01"
                                ref={el => registerRef(el, 'field-old_pending')}
                                onKeyDown={(e) => handleKeyDown(e, 'field-old_pending')}
                            />
                        </div>
                    </div>

                    <div className="sales-items">
                        <h3>Items <span className="text-muted">(Press F10 to search products)</span></h3>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Rate</th>
                                        <th>Product</th>
                                        <th>KG</th>
                                        <th>Bags</th>
                                        <th>Quantity</th>
                                        <th>Amount</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formData.items.map((item, index) => (
                                        <tr key={index}>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    value={item.rate}
                                                    onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                                                    step="0.01"
                                                    required
                                                    ref={el => registerRef(el, `field-item-${index}-rate`)}
                                                    onKeyDown={(e) => handleKeyDown(e, `field-item-${index}-rate`)}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={item.product_name}
                                                    onFocus={() => setActiveRowIndex(index)}
                                                    onChange={(e) => handleItemChange(index, 'product_name', e.target.value)}
                                                    placeholder="Type shortform or F10"
                                                    ref={el => registerRef(el, `field-item-${index}-product_name`)}
                                                    onKeyDown={(e) => handleKeyDown(e, `field-item-${index}-product_name`)}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={item.kg_values}
                                                    onChange={(e) => handleItemChange(index, 'kg_values', e.target.value)}
                                                    placeholder="10,20,30"
                                                    ref={el => registerRef(el, `field-item-${index}-kg_values`)}
                                                    onKeyDown={(e) => handleKeyDown(e, `field-item-${index}-kg_values`)}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    value={item.bags}
                                                    onChange={(e) => handleItemChange(index, 'bags', e.target.value)}
                                                    ref={el => registerRef(el, `field-item-${index}-bags`)}
                                                    onKeyDown={(e) => handleKeyDown(e, `field-item-${index}-bags`)}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                    step="0.01"
                                                    required
                                                    ref={el => registerRef(el, `field-item-${index}-quantity`)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            // Special case: on last item quantity, Enter adds new row (if enabled) or moves to transport
                                                            // For now, standard behavior
                                                            handleKeyDown(e, `field-item-${index}-quantity`);
                                                        } else {
                                                            handleKeyDown(e, `field-item-${index}-quantity`);
                                                        }
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    value={item.amount}
                                                    readOnly
                                                    tabIndex="-1"
                                                />
                                            </td>
                                            <td>
                                                <Button type="button" size="sm" variant="danger" onClick={() => removeRow(index)} icon="fas fa-times" />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Button type="button" onClick={addRow} icon="fas fa-plus">Add Row</Button>
                    </div>

                    <div className="sales-footer">
                        <div className="calculation-section">
                            <div className="calc-row">
                                <label>Subtotal:</label>
                                <span>₹{subtotal.toFixed(2)}</span>
                            </div>
                            <div className="calc-row">
                                <label>Transport Charges:</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={formData.transport_charges}
                                    onChange={(e) => setFormData({ ...formData, transport_charges: parseFloat(e.target.value) || 0 })}
                                    step="0.01"
                                    ref={el => registerRef(el, 'field-transport_charges')}
                                    onKeyDown={(e) => handleKeyDown(e, 'field-transport_charges')}
                                />
                            </div>
                            <div className="calc-row">
                                <label>Wages:</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={formData.wages}
                                    onChange={(e) => setFormData({ ...formData, wages: parseFloat(e.target.value) || 0 })}
                                    step="0.01"
                                    ref={el => registerRef(el, 'field-wages')}
                                    onKeyDown={(e) => handleKeyDown(e, 'field-wages')}
                                />
                            </div>
                            <div className="calc-row total">
                                <label>Total Amount:</label>
                                <span>₹{total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="form-actions">
                        <Button type="button" variant="secondary" onClick={() => navigate('/manage-sales')}>Cancel</Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            ref={el => registerRef(el, 'field-save-btn')}
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                                    handleKeyDown(e, 'field-save-btn');
                                }
                                // Allow default Enter for submit
                            }}
                        >
                            {loading ? 'Saving...' : 'Save Sale'}
                        </Button>
                    </div>
                </div>
            </form>

            <Modal isOpen={showProductModal} onClose={() => setShowProductModal(false)} title="Select Product" size="lg">
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search products..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        autoFocus
                    />
                </div>
                <div className="product-list">
                    {filteredProducts.map(product => (
                        <div
                            key={product.id}
                            className="product-item"
                            onClick={() => handleProductSelect(product, activeRowIndex)}
                        >
                            <strong>{product.name_english}</strong> ({product.short_form})
                            {product.name_tamil && <div className="text-muted">{product.name_tamil}</div>}
                        </div>
                    ))}
                </div>
            </Modal>
        </div>
    );
};

export default Sales;
