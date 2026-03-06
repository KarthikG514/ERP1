import { useState } from 'react';
import { api } from '../services/api';
import { PlusCircle, Loader2 } from 'lucide-react';

const OrderCreation = () => {
    const [formData, setFormData] = useState({
        product: '',
        quantity: '',
        customer: ''
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            if (!formData.product || !formData.quantity || !formData.customer) {
                throw new Error('All fields are required');
            }

            await api.createOrder({
                product: formData.product,
                quantity: parseInt(formData.quantity, 10),
                customer: formData.customer
            });

            setStatus({ type: 'success', message: 'Order created successfully!' });
            setFormData({ product: '', quantity: '', customer: '' });
        } catch (err) {
            setStatus({ type: 'error', message: err.message || 'Error creating order' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <h1 className="page-title">Create New Order</h1>

            <div className="card">
                {status.message && (
                    <div className="form-group">
                        <div className={`badge ${status.type === 'success' ? 'badge-success' : 'badge-danger'}`} style={{ padding: '0.75rem', fontSize: '0.9rem', marginBottom: '1rem', width: '100%', textAlign: 'center' }}>
                            {status.message}
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="product">Product Name</label>
                        <select
                            id="product"
                            name="product"
                            value={formData.product}
                            onChange={handleChange}
                            className="form-control"
                        >
                            <option value="">Select a product</option>
                            <option value="Smartphones (Pack of 10)">Smartphones (Pack of 10)</option>
                            <option value="Electronic Gadgets">Electronic Gadgets</option>
                            <option value="Apparel & Clothing">Apparel & Clothing</option>
                            <option value="Custom Gift Boxes">Custom Gift Boxes</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="quantity">Quantity</label>
                        <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            min="1"
                            value={formData.quantity}
                            onChange={handleChange}
                            className="form-control"
                            placeholder="e.g. 1000"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="customer">Customer / Destination</label>
                        <input
                            type="text"
                            id="customer"
                            name="customer"
                            value={formData.customer}
                            onChange={handleChange}
                            className="form-control"
                            placeholder="e.g. NY"
                        />
                    </div>

                    <div className="form-group" style={{ marginTop: '2rem' }}>
                        <button type="submit" className="btn" disabled={loading}>
                            {loading ? <Loader2 className="animate-pulse" size={20} /> : <PlusCircle size={20} />}
                            {loading ? 'Processing...' : 'Create Order'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default OrderCreation;
