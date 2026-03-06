import { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { api } from '../services/api';
import { PlayCircle, AlertTriangle, CheckCircle, Clock, Save, ArrowRight } from 'lucide-react';

const REASONS = [
    "Machine Failure",
    "Material Shortage",
    "Worker Shortage",
    "Transport Issue",
    "Maintenance"
];

const DepartmentDashboard = ({ role }) => {
    const { deptId } = useParams();
    const [data, setData] = useState({});
    const [deptData, setDeptData] = useState({});
    const [loading, setLoading] = useState(true);
    const [running, setRunning] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [selectedReasons, setSelectedReasons] = useState({});

    useEffect(() => {
        fetchOrdersAndSettings();
    }, [deptId]);

    const fetchOrdersAndSettings = async () => {
        try {
            const orders = await api.getOrders();
            const settings = await api.getDepartmentData(deptId);
            setData(orders);
            setDeptData(settings || {});
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (role !== 'root' && role !== deptId) {
        return <Navigate to="/" />; // Ensure someone logged in as inventory can't access production 
    }

    const runAgent = async () => {
        setRunning(true);
        try {
            await api.runAgent(deptId);
            await fetchOrdersAndSettings();
        } catch (error) {
            console.error('Error running agent:', error);
        } finally {
            setRunning(false);
        }
    };

    const handleReasonChange = (orderId, reason) => {
        setSelectedReasons({ ...selectedReasons, [orderId]: reason });
    };

    const submitReason = async (orderId) => {
        const reason = selectedReasons[orderId];
        if (!reason) return;
        try {
            await api.updateDelayReason(orderId, reason);
            await fetchOrdersAndSettings();
        } catch (error) {
            console.error('Error updating reason:', error);
        }
    };

    const saveSettings = async (e) => {
        e.preventDefault();
        setSavingSettings(true);
        try {
            await api.updateDepartmentData(deptId, deptData);
            alert('Department parameters updated successfully! AI Agent will now use this data.');
        } catch (e) {
            console.error(e);
            alert('Failed to save settings');
        } finally {
            setSavingSettings(false);
        }
    };

    const handleDeptDataChange = (e) => {
        setDeptData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const advanceOrder = async (orderId, currentStatus) => {
        let nextStatus = "Completed";
        if (currentStatus === "Pending" || currentStatus.includes("Production")) nextStatus = "Inventory Check";
        else if (currentStatus.includes("Inventory")) nextStatus = "Manufacturing";
        else if (currentStatus.includes("Manufacturing")) nextStatus = "Delivery";
        else if (currentStatus.includes("Delivery")) nextStatus = "Completed";

        try {
            await api.updateOrderStatus(orderId, nextStatus);
            await fetchOrdersAndSettings();
        } catch (e) {
            console.error("Failed to advance order", e);
        }
    };

    if (loading) return <div>Loading {deptId} dashboard...</div>;

    const title = deptId.charAt(0).toUpperCase() + deptId.slice(1) + ' Dashboard';

    const orderArray = Object.values(data || {});

    const deptQueue = orderArray.filter(o =>
        o.status.toLowerCase().includes(deptId.toLowerCase()) ||
        (deptId === 'production' && o.status === 'Pending')
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h1 className="page-title" style={{ margin: 0 }}>{title}</h1>
                <button className="btn" onClick={runAgent} disabled={running}>
                    {running ? <Clock className="animate-pulse" /> : <PlayCircle />}
                    {running ? 'Agent Analyzing...' : 'Run AI Agent'}
                </button>
            </div>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 className="card-title">Live Department Parameters (AI Input Data)</h3>
                <form onSubmit={saveSettings} style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem', alignItems: 'flex-end' }}>

                    {deptId === 'production' && (
                        <>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Production Capacity / Day <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(Wait: qty / capacity)</span></label>
                                <input type="number" name="capacity_per_day" value={deptData.capacity_per_day || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Status (Online / Offline)</label>
                                <input type="text" name="machine_status" value={deptData.machine_status || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                        </>
                    )}

                    {deptId === 'inventory' && (
                        <>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Steel Stock Levels</label>
                                <input type="number" name="steel" value={deptData.steel || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Plastic Stock Levels</label>
                                <input type="number" name="plastic" value={deptData.plastic || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                        </>
                    )}

                    {deptId === 'manufacturing' && (
                        <>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Machine 1 Total Capacity</label>
                                <input type="number" name="m1_capacity" value={deptData.m1_capacity || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Machine 2 Total Capacity</label>
                                <input type="number" name="m2_capacity" value={deptData.m2_capacity || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                        </>
                    )}

                    {deptId === 'delivery' && (
                        <>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Available Transport Trucks</label>
                                <input type="number" name="trucks_available" value={deptData.trucks_available || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                                <label>Average Delivery Time (Days)</label>
                                <input type="number" name="avg_delivery_days" value={deptData.avg_delivery_days || ''} onChange={handleDeptDataChange} className="form-control" />
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn" disabled={savingSettings}>
                        {savingSettings ? 'Saving...' : <><Save size={18} /> Update Data</>}
                    </button>
                </form>
            </div>

            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', marginTop: '2rem' }}>Order Pipeline</h2>

            {deptQueue.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <CheckCircle size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
                    <p style={{ color: 'var(--text-muted)' }}>No orders currently in the {title} queue.</p>
                </div>
            ) : (
                <div className="dashboard-grid">
                    {deptQueue.map((order) => (
                        <div key={order.order_id} className="card" style={{ borderLeft: order.predicted_delay ? '4px solid var(--danger)' : '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span className="card-title">Order #{order.order_id}</span>
                                <span className={`badge ${order.predicted_delay ? 'badge-danger' : 'badge-active'}`}>
                                    {order.status}
                                </span>
                            </div>

                            <div style={{ marginBottom: '1rem', color: 'var(--text-main)', display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <strong>Product:</strong> {order.product} <br />
                                    <strong>Quantity:</strong> {order.quantity} <br />
                                    <strong>Customer:</strong> {order.customer}
                                </div>
                                {!order.predicted_delay && (
                                    <button className="btn" style={{ padding: '0.5rem 1rem', display: 'flex', alignSelf: 'center' }} onClick={() => advanceOrder(order.order_id, order.status)}>
                                        Finish <ArrowRight size={18} />
                                    </button>
                                )}
                            </div>

                            {order.predicted_delay && (
                                <div className="insight-box warning">
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', color: 'var(--danger)', marginBottom: '0.5rem' }}>
                                        <AlertTriangle size={16} /> Blocked / Delay Detected by AI
                                    </span>

                                    {order.delay_reason ? (
                                        <div style={{ marginTop: '0.5rem' }}>
                                            <strong>AI Required Reason Logs:</strong> {order.delay_reason}
                                        </div>
                                    ) : (
                                        <div style={{ marginTop: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '8px' }}>
                                            <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>⚠️ Action Required: Provide Explanation to Root Agent</p>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <select
                                                    className="form-control inp"
                                                    style={{ flex: 1, backgroundColor: 'var(--surface2)', color: 'var(--text)' }}
                                                    value={selectedReasons[order.order_id] || ''}
                                                    onChange={(e) => handleReasonChange(order.order_id, e.target.value)}
                                                >
                                                    <option value="">Select Reason...</option>
                                                    {REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                                                </select>
                                                <button
                                                    className="btn btn-danger"
                                                    onClick={() => submitReason(order.order_id)}
                                                    disabled={!selectedReasons[order.order_id]}
                                                >
                                                    Submit
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DepartmentDashboard;
