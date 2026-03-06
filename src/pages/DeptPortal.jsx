import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import OrderPipeline from '../components/OrderPipeline';
import {
    PlayCircle, CheckCircle, AlertTriangle, Loader2,
    Upload, X, ImageIcon, ChevronRight, Building2
} from 'lucide-react';

const STAGE_MAP = {
    production: 'Production Planning',
    inventory: 'Inventory Check',
    manufacturing: 'Manufacturing',
    delivery: 'Delivery',
};

const DELAY_REASONS = [
    'Machine Failure', 'Material Shortage', 'Worker Shortage',
    'Power Outage', 'Quality Rejection', 'Transport Issue',
    'Supplier Delay', 'Maintenance Scheduled', 'Capacity Overload',
];

const DEPT_COLOR = {
    production: 'var(--primary)',
    inventory: 'var(--warning)',
    manufacturing: 'var(--purple)',
    delivery: 'var(--teal)',
};

// ── Dept info panel from JSON ─────────────────────────────────────
function DeptInfoPanel({ deptData, dept }) {
    if (!deptData) return null;
    const color = DEPT_COLOR[dept];

    return (
        <div className="card mb2">
            <div className="flex ic gap1 mb2">
                <Building2 size={18} color={color} />
                <span className="font-bold">{deptData.department_name || dept}</span>
                <span className="text-muted text-sm">· {deptData.location}</span>
                <span className="badge b-blue" style={{ marginLeft: 'auto' }}>Manager: {deptData.manager}</span>
            </div>

            <div className="grid g3 gap1">
                {dept === 'production' && (
                    <>
                        <div className="card card-sm" style={{ background: 'var(--surface2)' }}>
                            <div className="text-muted text-sm mb05">Capacity/Day</div>
                            <div className="font-800" style={{ fontSize: '1.4rem', color }}>{deptData.capacity_per_day} units</div>
                        </div>
                        <div className="card card-sm" style={{ background: 'var(--surface2)' }}>
                            <div className="text-muted text-sm mb05">Machine Status</div>
                            <div className="font-800" style={{ fontSize: '1.1rem', color: deptData.machine_status === 'Online' ? 'var(--success)' : 'var(--danger)' }}>
                                {deptData.machine_status}
                            </div>
                        </div>
                        <div className="card card-sm" style={{ background: 'var(--surface2)' }}>
                            <div className="text-muted text-sm mb05">Quality Pass Rate</div>
                            <div className="font-800" style={{ fontSize: '1.4rem', color: 'var(--success)' }}>{deptData.quality_pass_rate_pct}%</div>
                        </div>
                        <div className="g3 grid" style={{ gridColumn: '1/-1', gap: '.5rem' }}>
                            {(deptData.machines || []).map(m => (
                                <div key={m.id} className="card card-sm flex ic gap1" style={{ background: 'var(--bg)' }}>
                                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: m.status === 'Running' ? 'var(--success)' : m.status === 'Standby' ? 'var(--warning)' : 'var(--muted)' }} />
                                    <span className="text-sm font-bold">{m.name}</span>
                                    <span className={`badge ${m.status === 'Running' ? 'b-green' : 'b-yellow'}`} style={{ marginLeft: 'auto' }}>{m.status}</span>
                                    {m.efficiency > 0 && <span className="text-sm text-muted">{m.efficiency}%</span>}
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {dept === 'inventory' && (
                    (deptData.materials || []).map(mat => {
                        const pct = Math.min(100, Math.round(mat.available / mat.reorder_qty * 100));
                        const low = mat.available < mat.min_threshold;
                        return (
                            <div key={mat.name} className="card card-sm" style={{ background: 'var(--surface2)' }}>
                                <div className="flex ic jb mb05">
                                    <span className="text-sm font-bold">{mat.name}</span>
                                    {low && <span className="badge b-red">Low Stock</span>}
                                </div>
                                <div className="font-800 mt1" style={{ fontSize: '1.1rem', color: low ? 'var(--danger)' : 'var(--success)' }}>
                                    {mat.available.toLocaleString()} {mat.unit}
                                </div>
                                <div className="progress-wrap mt1">
                                    <div className={`progress-bar ${low ? 'prog-red' : 'prog-green'}`} style={{ width: `${pct}%` }} />
                                </div>
                                <div className="text-sm text-muted mt05">Min: {mat.min_threshold.toLocaleString()} · Supplier: {mat.supplier}</div>
                            </div>
                        );
                    })
                )}

                {dept === 'manufacturing' && (
                    (deptData.production_lines || []).map(line => (
                        <div key={line.id} className="card card-sm" style={{ background: 'var(--surface2)' }}>
                            <div className="flex ic jb mb05">
                                <span className="text-sm font-bold">{line.name}</span>
                                <span className={`badge ${line.status === 'Active' ? 'b-green' : 'b-yellow'}`}>{line.status}</span>
                            </div>
                            <div className="font-800 mt1" style={{ color }}>Queue: {line.current_queue.toLocaleString()} units</div>
                            <div className="text-sm text-muted mt05">{line.output_per_hour} units/hr</div>
                        </div>
                    ))
                )}

                {dept === 'delivery' && (
                    (deptData.vehicles || []).map(v => (
                        <div key={v.id} className="card card-sm" style={{ background: 'var(--surface2)' }}>
                            <div className="flex ic jb mb05">
                                <span className="text-sm font-bold">{v.id}</span>
                                <span className={`badge ${v.status === 'Available' ? 'b-green' : v.status === 'In Transit' ? 'b-blue' : 'b-red'}`}>{v.status}</span>
                            </div>
                            <div className="text-sm text-muted">{v.type} · {v.capacity_kg.toLocaleString()}kg</div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

// ── Image upload widget ────────────────────────────────────────────
function ImageUpload({ onChange }) {
    const [preview, setPreview] = useState(null);
    const inputRef = useRef();

    const handleFile = (file) => {
        if (!file) return;
        setPreview(URL.createObjectURL(file));
        onChange(file);
    };

    return (
        <div>
            <div
                className={`upload-box ${preview ? 'has-file' : ''}`}
                onClick={() => inputRef.current?.click()}
                onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
                onDragOver={e => e.preventDefault()}
            >
                {preview ? (
                    <div style={{ position: 'relative' }}>
                        <img src={preview} alt="preview" style={{ maxHeight: 120, borderRadius: 8 }} />
                        <button className="btn btn-danger btn-sm" style={{ position: 'absolute', top: 0, right: 0 }}
                            onClick={e => { e.stopPropagation(); setPreview(null); onChange(null); }}>
                            <X size={12} />
                        </button>
                    </div>
                ) : (
                    <>
                        <ImageIcon size={32} color="var(--muted)" />
                        <p className="text-sm text-muted mt1">Click or drag to upload delay evidence photo</p>
                    </>
                )}
            </div>
            <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => handleFile(e.target.files[0])} />
        </div>
    );
}

// ── Main Component ─────────────────────────────────────────────────
export default function DeptPortal() {
    const { dept } = useParams();
    const { auth } = useAuth();
    const stage = STAGE_MAP[dept];
    const color = DEPT_COLOR[dept];

    const [orders, setOrders] = useState({});
    const [deptData, setDeptData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [subMap, setSubMap] = useState({});

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [ords, dd] = await Promise.all([api.getOrders(), api.getDeptData(dept)]);
            setOrders(ords);
            setDeptData(dd);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, [dept]);

    useEffect(() => { load(); }, [load]);

    const myOrders = Object.values(orders).filter(o => o.status === stage);

    const initSub = (oid) => setSubMap(m => ({
        ...m, [oid]: { step: 1, completion_pct: 50, delay_reason: '', notes: '', approved: false, image: null, result: null, loading: false }
    }));

    const setSub = (oid, key, val) => setSubMap(m => ({ ...m, [oid]: { ...m[oid], [key]: val } }));

    const submitProgress = async (oid) => {
        setSub(oid, 'loading', true);
        try {
            const s = subMap[oid];
            const approved = s.completion_pct >= 100;
            const result = await api.deptSubmit(dept, { ...s, approved, order_id: oid, delay_reason: '', image: null });

            if (result.delay_detected) {
                setSub(oid, 'result', result);
                setSub(oid, 'step', 2);
            } else {
                setSub(oid, 'result', result);
                setSub(oid, 'step', 3);
            }
            setSub(oid, 'loading', false);
            load();
        } catch (e) {
            setSub(oid, 'result', { error: e.message });
            setSub(oid, 'loading', false);
        }
    };

    const submitReason = async (oid) => {
        setSub(oid, 'loading', true);
        try {
            const s = subMap[oid];
            const result = await api.deptSubmit(dept, { ...s, order_id: oid });
            setSub(oid, 'result', result);
            setSub(oid, 'step', 3);
            setSub(oid, 'loading', false);
            load();
        } catch (e) {
            setSub(oid, 'result', { error: e.message });
            setSub(oid, 'loading', false);
        }
    };

    return (
        <div className="fade-in">
            <div className="ph">
                <div className="ph-left">
                    <h1 style={{ color }}>{stage} Portal</h1>
                    <p>{auth?.name} · {deptData?.location}</p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={load}>Refresh</button>
            </div>

            {deptData && <DeptInfoPanel deptData={deptData} dept={dept} />}

            {/* Order Queue */}
            <div className="flex ic jb mb2">
                <h2 className="font-bold" style={{ fontSize: '1rem' }}>
                    Orders In Queue
                    <span className="badge b-blue" style={{ marginLeft: '.5rem' }}>{myOrders.length}</span>
                </h2>
            </div>

            {loading ? <p className="text-muted">Loading…</p> :
                myOrders.length === 0 ? (
                    <div className="card text-center" style={{ padding: '3rem' }}>
                        <CheckCircle size={40} color="var(--success)" style={{ margin: '0 auto .75rem' }} />
                        <p className="font-bold">Queue is clear!</p>
                        <p className="text-muted text-sm mt1">No orders pending in {stage}.</p>
                    </div>
                ) : myOrders.map(order => {
                    const sub = subMap[order.order_id];
                    const sp = (order.progress || {})[stage] || {};
                    const hasDelay = sp.predicted_delay;
                    const insight = sp.ai_insight;

                    return (
                        <div key={order.order_id} className="card mb2" style={{ borderLeft: `3px solid ${hasDelay ? 'var(--danger)' : color}` }}>
                            {/* Header */}
                            <div className="flex ic jb mb2">
                                <div>
                                    <span className="font-bold" style={{ fontSize: '1rem' }}>Order #{order.order_id}</span>
                                    <span className="text-muted text-sm" style={{ marginLeft: '1rem' }}>
                                        User: <strong>{order.customer}</strong> · Ordered: {new Date(order.created_at * 1000).toLocaleDateString()} · {order.product} ({order.quantity} units)
                                    </span>
                                </div>
                                {hasDelay
                                    ? <span className="badge b-red"><AlertTriangle size={10} /> AI Delay Detected</span>
                                    : <span className="badge b-blue">Awaiting Action</span>
                                }
                            </div>

                            <OrderPipeline order={order} />

                            {/* AI insight */}
                            {insight && (
                                <div className={`info-box ${hasDelay ? 'ib-red' : 'ib-blue'} mt2`}>
                                    <strong>🤖 AI Agent:</strong> {insight}
                                </div>
                            )}

                            {/* Image from previous delay */}
                            {order.delay_image && (
                                <div className="mt2">
                                    <p className="text-sm text-muted mb1"><ImageIcon size={12} style={{ verticalAlign: 'middle' }} /> Delay evidence:</p>
                                    <img src={`http://localhost:8000${order.delay_image}`} alt="delay" style={{ maxHeight: 140, borderRadius: 8 }} />
                                </div>
                            )}

                            {/* Action area */}
                            {!sub ? (
                                <button className="btn btn-primary btn-sm mt2" onClick={() => initSub(order.order_id)}>
                                    <PlayCircle size={14} /> Update Progress
                                </button>
                            ) : sub.step === 1 ? (
                                <div className="card card-sm mt2" style={{ background: 'var(--surface2)' }}>
                                    <h4 style={{ marginBottom: '1rem', color: 'var(--text)' }}>Update Stage Progress</h4>
                                    <div className="grid g2 gap1">
                                        <div className="fg">
                                            <label>Stage Completion: {sub.completion_pct}%</label>
                                            <input type="range" min="0" max="100"
                                                value={sub.completion_pct}
                                                onChange={e => setSub(order.order_id, 'completion_pct', +e.target.value)} />
                                            <div className="progress-wrap mt05">
                                                <div className="progress-bar prog-blue" style={{ width: `${sub.completion_pct}%` }} />
                                            </div>
                                        </div>
                                        <div className="fg">
                                            <label>Notes (optional)</label>
                                            <input type="text" className="inp" value={sub.notes}
                                                placeholder="Any additional context…"
                                                onChange={e => setSub(order.order_id, 'notes', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="flex ic gap2 mt2">
                                        <button className="btn btn-primary btn-sm" disabled={sub.loading}
                                            onClick={() => submitProgress(order.order_id)}>
                                            {sub.loading ? <Loader2 size={14} className="spin" /> : <PlayCircle size={14} />}
                                            {sub.loading ? 'Checking…' : 'Submit Progress'}
                                        </button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => setSubMap(m => ({ ...m, [order.order_id]: undefined }))}>
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : sub.step === 2 ? (
                                <div className="card card-sm mt2" style={{ background: 'var(--danger-light)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                    <h4 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>
                                        <AlertTriangle size={16} style={{ verticalAlign: 'middle' }} /> Automation System detected a delay!
                                    </h4>
                                    <p className="text-sm mb2" style={{ color: 'var(--muted)' }}>{sub.result?.agent_insight}</p>

                                    <div className="fg">
                                        <label>Delay Reason (Required by Root Agent)</label>
                                        <select className="inp" value={sub.delay_reason}
                                            onChange={e => setSub(order.order_id, 'delay_reason', e.target.value)}>
                                            <option value="">Select a reason...</option>
                                            {DELAY_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                                        </select>
                                    </div>
                                    <div className="fg">
                                        <label><ImageIcon size={12} style={{ verticalAlign: 'middle' }} /> Upload Delay Evidence (Required)</label>
                                        <ImageUpload onChange={f => setSub(order.order_id, 'image', f)} />
                                    </div>
                                    <div className="flex ic gap2 mt2">
                                        <button className="btn btn-danger btn-sm" disabled={sub.loading || !sub.delay_reason || !sub.image}
                                            onClick={() => submitReason(order.order_id)}>
                                            {sub.loading ? <Loader2 size={14} className="spin" /> : <Upload size={14} />}
                                            {sub.loading ? 'Submitting…' : 'Submit Evidence'}
                                        </button>
                                    </div>
                                </div>
                            ) : sub.step === 3 ? (
                                <div className={`info-box ${sub.result.delay_detected ? 'ib-red' : 'ib-green'} mt2`}>
                                    {sub.result.delay_detected
                                        ? <><AlertTriangle size={14} style={{ verticalAlign: 'middle' }} /> <strong>Delay logged.</strong> Staying in {sub.result.stage}.</>
                                        : sub.result.moved_to !== sub.result.stage
                                            ? <><CheckCircle size={14} style={{ verticalAlign: 'middle' }} /> <strong>100% Complete!</strong> <ChevronRight size={12} style={{ verticalAlign: 'middle' }} /> Moved to <strong>{sub.result.moved_to}</strong>.</>
                                            : <><CheckCircle size={14} style={{ verticalAlign: 'middle' }} /> <strong>Progress Saved!</strong> Currently at {sub.completion_pct}%. Staying in {sub.result.stage}.</>
                                    }
                                    <div className="mt1 text-sm">{sub.result.agent_insight}</div>

                                    {sub.result.moved_to === sub.result.stage && (
                                        <button className="btn btn-ghost btn-sm mt2" onClick={() => initSub(order.order_id)}>
                                            Edit / Update Progress Again
                                        </button>
                                    )}
                                </div>
                            ) : null}
                        </div>
                    );
                })}
        </div>
    );
}
