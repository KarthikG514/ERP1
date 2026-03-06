import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import OrderPipeline from '../components/OrderPipeline';
import { RefreshCw, ShoppingCart, AlertTriangle } from 'lucide-react';

export default function OrdersPage() {
    const [orders, setOrders] = useState({});
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try { setOrders(await api.getOrders()); }
        catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    const arr = Object.values(orders).sort((a, b) => (b.created_at || 0) - (a.created_at || 0));

    return (
        <div className="fade-in">
            <div className="ph">
                <div className="ph-left">
                    <h1><ShoppingCart size={24} color="var(--primary)" /> Order Pipeline Tracker</h1>
                    <p>Live view of all orders flowing through the 4-department pipeline</p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {loading ? <p className="text-muted">Loading orders…</p> : arr.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
                    <ShoppingCart size={48} color="var(--muted)" />
                    <p className="text-muted mt2">No orders yet. Create the first order!</p>
                </div>
            ) : (
                <div className="grid" style={{ gap: '1.25rem' }}>
                    {arr.map(order => (
                        <div key={order.order_id} className="card fade-in">
                            <div className="flex ic jb mb2">
                                <div>
                                    <span className="font-bold" style={{ fontSize: '1rem' }}>
                                        Order #{order.order_id}
                                    </span>
                                    <span className="text-muted text-sm" style={{ marginLeft: '1rem' }}>
                                        {order.product} · Qty {order.quantity} · {order.customer}
                                    </span>
                                </div>
                                <div className="flex ic gap1">
                                    {order.predicted_delay && <span className="badge b-red"><AlertTriangle size={9} /> Delay</span>}
                                    <span className={`badge ${order.status === 'Completed' ? 'b-green' : 'b-blue'}`}>{order.status}</span>
                                </div>
                            </div>

                            <OrderPipeline order={order} />

                            {order.delay_reason && (
                                <div className="info-box ib-red mt2 text-sm">
                                    <strong>Delay Reason:</strong> {order.delay_reason}
                                </div>
                            )}
                            {order.predicted_delay && !order.delay_reason && (
                                <div className="info-box ib-red mt2 text-sm">
                                    <AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                    AI Agent has flagged a delay. Awaiting department reason submission.
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
