import { useState } from 'react';
import { api } from '../services/api';
import { PlusCircle, Loader2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CreateOrder() {
    const [form, setForm] = useState({ product: 'Smartphones (Pack of 10)', quantity: 1000, customer: '' });
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const nav = useNavigate();

    const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setStatus(null);
        try {
            const order = await api.createOrder({ ...form, quantity: parseInt(form.quantity) });
            setStatus({ type: 'success', msg: `Order #${order.order_id} created! Moving to Production Planning.` });
            setTimeout(() => nav('/orders'), 1500);
        } catch (err) {
            setStatus({ type: 'error', msg: err.response?.data?.detail || 'Failed to create order' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fade-in" style={{ maxWidth: 560 }}>
            <div className="ph">
                <div className="ph-left">
                    <h1><PlusCircle size={24} color="var(--primary)" /> Create New Order</h1>
                    <p>Submit a customer production order into the pipeline</p>
                </div>
            </div>

            <div className="card">
                {status && (
                    <div className={`alert ${status.type === 'success' ? 'alert-green' : 'alert-red'} mb2`}>
                        {status.type === 'success' && <CheckCircle size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />}
                        {status.msg}
                    </div>
                )}

                <form onSubmit={onSubmit}>
                    <div className="fg">
                        <label>Product</label>
                        <select name="product" className="inp" value={form.product} onChange={onChange}>
                            <option>Smartphones (Pack of 10)</option>
                            <option>Electronic Gadgets</option>
                            <option>Apparel & Clothing</option>
                            <option>Custom Gift Boxes</option>
                        </select>
                    </div>
                    <div className="fg">
                        <label>Quantity (Units)</label>
                        <input name="quantity" type="number" min="1" className="inp" value={form.quantity} onChange={onChange} required />
                    </div>
                    <div className="fg">
                        <label>Customer / Destination</label>
                        <input name="customer" type="text" className="inp" value={form.customer} onChange={onChange} placeholder="e.g. Chennai, NY, Client A" required />
                    </div>
                    <button className="btn btn-primary w-full mt2" type="submit" disabled={loading}>
                        {loading ? <Loader2 size={16} className="spin" /> : <PlusCircle size={16} />}
                        {loading ? 'Creating…' : 'Create & Launch Order'}
                    </button>
                </form>
            </div>
        </div>
    );
}
