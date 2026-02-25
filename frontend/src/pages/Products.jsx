import React, { useState, useEffect } from 'react';
import { productService } from '../services/productService';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Common/Modal';
import Button from '../components/Common/Button';
import FormInput from '../components/Common/FormInput';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorMessage from '../components/Common/ErrorMessage';

const Products = () => {
    const { showToast } = useToast();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name_english: '',
        name_tamil: '',
        short_form: ''
    });

    useEffect(() => {
        loadProducts();
    }, [search]);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const response = await productService.getAll(search);
            if (response.success) {
                setProducts(response.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) {
                await productService.update(editingProduct.id, formData);
            } else {
                await productService.create(formData);
            }
            setShowModal(false);
            setFormData({ name_english: '', name_tamil: '', short_form: '' });
            setEditingProduct(null);
            showToast(editingProduct ? 'Product updated successfully!' : 'Product created successfully!', 'success');
            loadProducts();
        } catch (err) {
            showToast(err.response?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name_english: product.name_english,
            name_tamil: product.name_tamil || '',
            short_form: product.short_form
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await productService.delete(id);
            showToast('Product deleted successfully!', 'success');
            loadProducts();
        } catch (err) {
            showToast(err.response?.data?.message || 'Delete failed', 'error');
        }
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setFormData({ name_english: '', name_tamil: '', short_form: '' });
        setShowModal(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1>Manage Products</h1>
                <Button onClick={handleAdd} icon="fas fa-plus">Add Product</Button>
            </div>

            {error && <ErrorMessage message={error} onRetry={loadProducts} />}

            <div className="card">
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Product Name (English)</th>
                                <th>Product Name (Tamil)</th>
                                <th>Short Form</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4">
                                        <div className="flex justify-center py-8">
                                            <LoadingSpinner />
                                        </div>
                                    </td>
                                </tr>
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-8 text-secondary">
                                        No products found.
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.name_english}</td>
                                        <td>{product.name_tamil}</td>
                                        <td><strong>{product.short_form}</strong></td>
                                        <td>
                                            <Button size="sm" variant="secondary" onClick={() => handleEdit(product)} icon="fas fa-edit">Edit</Button>
                                            {' '}
                                            <Button size="sm" variant="danger" onClick={() => handleDelete(product.id)} icon="fas fa-trash">Delete</Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingProduct ? 'Edit Product' : 'Add Product'}>
                <form onSubmit={handleSubmit}>
                    <FormInput
                        label="Product Name (English)"
                        name="name_english"
                        value={formData.name_english}
                        onChange={(e) => setFormData({ ...formData, name_english: e.target.value })}
                        required
                    />
                    <FormInput
                        label="Product Name (Tamil)"
                        name="name_tamil"
                        value={formData.name_tamil}
                        onChange={(e) => setFormData({ ...formData, name_tamil: e.target.value })}
                    />
                    <FormInput
                        label="Short Form"
                        name="short_form"
                        value={formData.short_form}
                        onChange={(e) => setFormData({ ...formData, short_form: e.target.value.toUpperCase() })}
                        required
                    />
                    <div className="modal-footer">
                        <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit">{editingProduct ? 'Update' : 'Create'}</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Products;
