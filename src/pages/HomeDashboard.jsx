import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Activity, Package, CheckCircle, Clock } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const HomeDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const result = await api.getRootDashboard();
            setData(result);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading timeline...</div>;
    if (!data) return <div>Error loading data</div>;

    const orderArray = Object.values(data.customer_order_history);

    return (
        <>
            <h1 className="page-title">Global Order Timeline <Activity style={{ display: 'inline', color: 'var(--primary)' }} /></h1>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 className="card-title" style={{ marginBottom: '1rem' }}>Live Order Status (All Active Shipments)</h3>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Destination</th>
                                <th>Status Timeline</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orderArray.map((order) => (
                                <tr key={order.order_id}>
                                    <td><strong>{order.order_id || 'N/A'}</strong></td>
                                    <td>{order.product}</td>
                                    <td>{order.quantity}</td>
                                    <td>{order.customer}</td>
                                    <td>
                                        <span className={`badge ${order.predicted_delay ? 'badge-danger' : order.status === 'Completed' ? 'badge-success' : 'badge-active'}`}>
                                            {order.status} {order.predicted_delay && '(AI Delay Detected)'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {orderArray.length === 0 && (
                                <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No active orders</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

export default HomeDashboard;
