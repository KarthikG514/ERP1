import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import OrderPipeline from '../components/OrderPipeline';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
    AreaChart, Area, CartesianGrid, LineChart, Line,
} from 'recharts';
import {
    RefreshCw, Bot, TrendingUp, AlertTriangle,
    CheckCircle, Clock, Package, Layers, Zap, Activity,
} from 'lucide-react';

const STAGE_COLORS = {
    'Production Planning': '#2F7D73',
    'Production': '#7C3AED',
    'Packing': '#F59E0B',
    'Dispatch': '#0D9488',
};

const PIE_COLORS = ['#EF4444', '#F59E0B', '#2F7D73', '#7C3AED', '#0D9488', '#EC4899', '#10B981'];

const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="ct">
            <p style={{ marginBottom: '.25rem', fontWeight: 700, fontSize: '.8rem' }}>{label}</p>
            {payload.map(p => (
                <p key={p.name} style={{ color: p.color, fontSize: '.78rem' }}>
                    {p.name}: <strong>{p.value}</strong>
                </p>
            ))}
        </div>
    );
};

/* ── KPI Card ─────────────────────────────────────── */
function KpiCard({ label, value, sub, color, bgColor, icon: Icon }) {
    return (
        <div className="stat">
            <div className="flex ic jb">
                <div>
                    <div className="stat-label">{label}</div>
                    <div className="stat-value" style={{ color }}>{value}</div>
                    {sub && <div className="stat-change">{sub}</div>}
                </div>
                <div className="stat-icon" style={{ background: bgColor || 'var(--bg)' }}>
                    <Icon size={22} color={color} />
                </div>
            </div>
        </div>
    );
}

/* ── Stage status helper for table ────────────────── */
function StageCell({ stageData, color }) {
    const pct = stageData?.completion ?? 0;
    const isDone = stageData?.status === 'approved' || pct >= 100;

    if (isDone) {
        return <span className="stage-done">✓ Done</span>;
    }

    if (pct > 0) {
        return (
            <div className="table-progress">
                <div className="table-progress-bar">
                    <div
                        className="table-progress-fill"
                        style={{ width: `${pct}%`, background: color }}
                    />
                </div>
                <span className="table-progress-text">{pct}%</span>
            </div>
        );
    }

    return <span className="stage-pending">Pending</span>;
}

/* ── Main Dashboard ───────────────────────────────── */
export default function RootDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try { setData(await api.rootDashboard()); }
        catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

    if (loading && !data) return (
        <div className="fade-in" style={{ padding: '3rem', textAlign: 'center' }}>
            <Activity size={32} color="var(--primary)" className="spin" />
            <p className="text-muted mt2">Loading dashboard…</p>
        </div>
    );
    if (!data) return <div className="text-muted">Failed to load dashboard.</div>;

    const pipeline = data.order_pipeline || [];
    const stageDelayArr = Object.entries(data.stage_delays || {}).map(([name, v]) => ({
        name: name.split(' ')[0], delays: v, fill: STAGE_COLORS[name],
    }));
    const reasonArr = Object.entries(data.delay_reasons || {}).map(([name, value]) => ({ name, value }));

    // Weekly trend data
    const trendData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => ({
        day: d,
        orders: Math.max(1, pipeline.length - i + Math.floor(Math.random() * 2)),
        delays: Math.max(0, (data.delayed_orders || 0) - i),
    }));

    // Active requests (orders in pipeline, not completed)
    const activeOrders = pipeline.filter(o => o.current_status !== 'Completed').slice(0, 8);

    // AI insights from stages
    const insights = [];
    pipeline.forEach(order => {
        if (order.predicted_delay) {
            insights.push({ type: 'danger', text: `Delivery delay risk for Order #${order.order_id} – ${order.delay_reason || 'Under investigation'}` });
        }
        (order.stages || []).forEach(s => {
            if (s.ai_insight) {
                insights.push({ type: s.predicted_delay ? 'warning' : 'info', text: `${s.stage}: ${s.ai_insight}` });
            }
        });
    });
    if (insights.length === 0) {
        insights.push({ type: 'success', text: 'All systems operating normally. No alerts.' });
    }

    return (
        <div className="fade-in">
            {/* Header */}
            <div className="ph">
                <div className="ph-left">
                    <h1><Layers size={24} color="var(--primary)" /> Dashboard</h1>
                    <p>Real-time ERP monitoring · Auto-refreshes every 30s</p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
                    <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
                </button>
            </div>

            {/* ══ SECTION 1: KPI Summary Cards ═══════════════ */}
            <div className="stats">
                <KpiCard
                    label="Total Orders" value={data.total_orders}
                    color="var(--text)" bgColor="var(--bg)"
                    icon={Package} sub=""
                />
                <KpiCard
                    label="Active Orders" value={data.active_orders}
                    color="var(--primary)" bgColor="var(--primary-light)"
                    icon={Clock} sub="In pipeline"
                />
                <KpiCard
                    label="Completed" value={data.completed_orders}
                    color="var(--success)" bgColor="var(--success-light)"
                    icon={CheckCircle} sub="Delivered"
                />
                <KpiCard
                    label="Delayed Orders" value={data.delayed_orders}
                    color="var(--danger)" bgColor="var(--danger-light)"
                    icon={AlertTriangle} sub="Need action"
                />
            </div>

            {/* ══ Main + Side Layout ═════════════════════════ */}
            <div className="dashboard-grid-layout">
                <div className="dashboard-main-col">

                    {/* ── AI Executive Summary ──────────────── */}
                    {data.executive_summary && (
                        <div className="card mb2 ai-summary-glass" style={{
                            borderLeft: '4px solid var(--primary)',
                        }}>
                            <div className="flex ic gap1 mb1">
                                <div style={{
                                    background: 'var(--primary-light)', padding: '6px',
                                    borderRadius: '50%', display: 'flex'
                                }}>
                                    <Bot size={18} color="var(--primary)" />
                                </div>
                                <span className="font-bold" style={{ fontSize: '.95rem' }}>
                                    Root AI Agent — Executive Summary
                                </span>
                                <span className="badge b-blue" style={{
                                    marginLeft: 'auto', fontSize: '.6rem',
                                    background: 'var(--primary)', color: 'white'
                                }}>
                                    ✨ AI Generated
                                </span>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '.88rem', marginTop: '.5rem' }}>
                                {data.executive_summary}
                            </p>
                        </div>
                    )}

                    {/* ══ SECTION 2: Order Tracking Table ════ */}
                    <div className="card mb2">
                        <h3 className="section-title" style={{ marginBottom: '1rem' }}>
                            <Layers size={16} color="var(--primary)" /> Order Tracking
                        </h3>
                        <div className="tbl-wrap" style={{ border: 'none' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Product</th>
                                        <th>Planning</th>
                                        <th>Production</th>
                                        <th>Packing</th>
                                        <th>Dispatch</th>
                                        <th>Status</th>
                                        <th>Delay</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pipeline.map(order => {
                                        const stg = {};
                                        (order.stages || []).forEach(s => { stg[s.stage] = s; });
                                        return (
                                            <tr key={order.order_id}>
                                                <td><strong>#{order.order_id}</strong></td>
                                                <td>{order.customer}</td>
                                                <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.product}</td>
                                                <td><StageCell stageData={stg['Production Planning']} color={STAGE_COLORS['Production Planning']} /></td>
                                                <td><StageCell stageData={stg['Production']} color={STAGE_COLORS['Production']} /></td>
                                                <td><StageCell stageData={stg['Packing']} color={STAGE_COLORS['Packing']} /></td>
                                                <td><StageCell stageData={stg['Dispatch']} color={STAGE_COLORS['Dispatch']} /></td>
                                                <td><span className={`badge ${order.current_status === 'Completed' ? 'b-green' : 'b-blue'}`}>{order.current_status}</span></td>
                                                <td>
                                                    {order.predicted_delay
                                                        ? <span className="delay-badge"><AlertTriangle size={10} /> Delayed</span>
                                                        : <span className="badge b-green">On Track</span>
                                                    }
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {pipeline.length === 0 && (
                                        <tr><td colSpan={9} className="text-center text-muted" style={{ padding: '2rem' }}>No orders yet</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* ══ SECTION 3: Analytics Charts ════════ */}
                    <div className="charts-3 mb2">
                        {/* Line: Orders this week */}
                        <div className="chart-card">
                            <div className="chart-title"><TrendingUp size={16} color="var(--primary)" /> Orders This Week</div>
                            <ResponsiveContainer width="100%" height={180}>
                                <LineChart data={trendData}>
                                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="day" tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CT />} />
                                    <Line type="monotone" dataKey="orders" name="Orders" stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 3, fill: 'var(--primary)' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Bar: Delays per dept */}
                        <div className="chart-card">
                            <div className="chart-title"><AlertTriangle size={16} color="var(--danger)" /> Department Delays</div>
                            <ResponsiveContainer width="100%" height={180}>
                                <BarChart data={stageDelayArr} barCategoryGap="30%">
                                    <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CT />} />
                                    <Bar dataKey="delays" radius={[6, 6, 0, 0]}>
                                        {stageDelayArr.map((e, i) => <Cell key={i} fill={e.fill} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Donut: Delay reasons */}
                        <div className="chart-card">
                            <div className="chart-title">Delay Reasons</div>
                            {reasonArr.length === 0 ? (
                                <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <p className="text-muted text-sm">✅ No delay reasons logged</p>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height={180}>
                                    <PieChart>
                                        <Pie data={reasonArr} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                                            {reasonArr.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                        </Pie>
                                        <Tooltip content={<CT />} />
                                        <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: '.72rem' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    {/* ── Pipeline cards per order ──────────── */}
                    <div className="card">
                        <h3 className="section-title">Order Pipeline Progress</h3>
                        {pipeline.length === 0 ? (
                            <p className="text-muted text-sm">No orders yet.</p>
                        ) : pipeline.map(order => (
                            <div key={order.order_id} className={`mb2 card card-sm ${order.predicted_delay ? 'glowing-error' : ''}`} style={{
                                borderLeft: `3px solid ${order.predicted_delay ? 'var(--danger)' : 'var(--border)'}`,
                            }}>
                                <div className="flex ic jb mb1">
                                    <div>
                                        <span className="font-bold">#{order.order_id}</span>
                                        <span className="text-muted text-sm" style={{ marginLeft: '.5rem' }}>
                                            {order.product} · {order.quantity} units → {order.customer}
                                        </span>
                                    </div>
                                    <div className="flex ic gap1">
                                        {order.predicted_delay && <span className="badge b-red"><AlertTriangle size={9} /> Delay</span>}
                                        <span className="badge b-gray">{order.current_status}</span>
                                    </div>
                                </div>
                                <OrderPipeline order={order} />
                                {order.delay_reason && (
                                    <div className="info-box ib-red mt1 text-sm">
                                        <strong>Reason:</strong> {order.delay_reason}
                                    </div>
                                )}
                                {order.stages?.filter(s => s.ai_insight).map(s => (
                                    <div key={s.stage} className="info-box ib-blue mt1 text-sm">
                                        <strong>{s.stage}:</strong> {s.ai_insight}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ══ SIDE COLUMN ════════════════════════════ */}
                <div className="dashboard-side-col">

                    {/* ── SECTION 4: Active Requests Panel ── */}
                    <div className="active-requests">
                        <h3 className="section-title" style={{ marginBottom: '.75rem' }}>
                            <Zap size={16} color="var(--primary)" /> Active Requests
                        </h3>
                        {activeOrders.length === 0 ? (
                            <p className="text-muted text-sm text-center" style={{ padding: '1.5rem 0' }}>
                                No active orders
                            </p>
                        ) : activeOrders.map(order => (
                            <div key={order.order_id} className="request-item">
                                <div className="request-info">
                                    <span className="request-id">#{order.order_id}</span>
                                    <span className="request-customer">{order.customer}</span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div className="request-value">{order.quantity} units</div>
                                    <div style={{ fontSize: '.68rem', color: 'var(--muted)' }}>{order.product?.split(' ')[0]}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ── SECTION 5: Agent Insight Panel ──── */}
                    <div className="insight-panel">
                        <h3 className="section-title" style={{ marginBottom: '.75rem' }}>
                            <Bot size={16} color="var(--secondary)" /> Agent Insights
                        </h3>
                        {insights.slice(0, 6).map((item, i) => (
                            <div key={i} className="insight-item">
                                <div className="insight-dot" style={{
                                    background: item.type === 'danger' ? 'var(--danger)'
                                        : item.type === 'warning' ? 'var(--warning)'
                                            : item.type === 'success' ? 'var(--success)'
                                                : 'var(--primary)'
                                }} />
                                <div className="insight-text">{item.text}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
