import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { purchaseService } from '../services/purchaseService';
import { productService } from '../services/productService';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Common/Modal';
import Button from '../components/Common/Button';
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';
import { calculateBags, calculateQuantity, calculateAmount, calculateSubtotal, formatDateForInput } from '../utils/calculations';
import './Sales.css';

const Purchases = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);
    const [showProductModal, setShowProductModal] = useState(false);
    const [activeRowIndex, setActiveRowIndex] = useState(null);
    const [productSearch, setProductSearch] = useState('');

    const [formData, setFormData] = useState({
        date: formatDateForInput(new Date()),
        invoice_number: '',
        supplier_name: '',
        transport_charges: 0,
        wages: 0,
        items: [{ product_id: '', product_name: '', rate: '', kg_values: '', bags: 0, quantity: 0, amount: 0 }]
    });

    useEffect(() => {
        loadInitialData();
    }, [id]);

    const loadInitialData = async () => {
        try {
            const productsRes = await productService.getAll();
            if (productsRes.success) setProducts(productsRes.data);

            if (id) {
                const purchaseRes = await purchaseService.getById(id);
                if (purchaseRes.success) {
                    const purchase = purchaseRes.data;
                    setFormData({
                        date: formatDateForInput(purchase.date),
                        invoice_number: purchase.invoice_number,
                        supplier_name: purchase.supplier_name,
                        transport_charges: purchase.transport_charges,
                        wages: purchase.wages,
                        items: purchase.items.map(item => ({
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
                const invoiceRes = await purchaseService.getNextInvoice();
                if (invoiceRes.success) {
                    setFormData(prev => ({ ...prev, invoice_number: invoiceRes.data }));
                }
            }
        } catch (err) {
            showToast('Failed to load data', 'error');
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
        if (formData.items.length === 1) return;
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
            const total = subtotal + parseFloat(formData.transport_charges) + parseFloat(formData.wages);

            const purchaseData = {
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
                await purchaseService.update(id, purchaseData);
            } else {
                await purchaseService.create(purchaseData);
            }

            showToast('Purchase saved successfully!', 'success');
            navigate('/manage-purchases');
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to save purchase', 'error');
        } finally {
            setLoading(false);
        }
    };

    const subtotal = calculateSubtotal(formData.items);
    const total = subtotal + parseFloat(formData.transport_charges) + parseFloat(formData.wages);

    const filteredProducts = products.filter(p =>
        p.name_english.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.short_form.toLowerCase().includes(productSearch.toLowerCase())
    );

    // Navigation Refs
    const inputRefs = React.useRef({});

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
        const fullOrder = ['field-date', 'field-supplier_name'];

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
            <h1>{id ? 'Edit Purchase' : 'Purchase Entry'}</h1>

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
                            <input type="text" className="form-input" value={formData.invoice_number} readOnly tabIndex="-1" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Supplier Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.supplier_name}
                                onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value.toUpperCase() })}
                                required
                                placeholder="Enter supplier name"
                                autoFocus
                                ref={el => registerRef(el, 'field-supplier_name')}
                                onKeyDown={(e) => handleKeyDown(e, 'field-supplier_name')}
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
                                                    onKeyDown={(e) => handleKeyDown(e, `field-item-${index}-quantity`)}
                                                />
                                            </td>
                                            <td>
                                                <input type="number" className="form-input" value={item.amount} readOnly tabIndex="-1" />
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
                        <Button type="button" variant="secondary" onClick={() => navigate('/manage-purchases')}>Cancel</Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            ref={el => registerRef(el, 'field-save-btn')}
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                                    handleKeyDown(e, 'field-save-btn');
                                }
                            }}
                        >
                            {loading ? 'Saving...' : 'Save Purchase'}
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

export default Purchases;
