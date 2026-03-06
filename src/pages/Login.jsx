import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ShieldCheck, Mail, Lock, Loader2 } from 'lucide-react';

const DEMO_ACCOUNTS = [
    { email: 'root@erp.com', role: 'Root Admin – Full Access' },
    { email: 'production@erp.com', role: 'Production Planning Dept.' },
    { email: 'inventory@erp.com', role: 'Inventory Dept.' },
    { email: 'manufacturing@erp.com', role: 'Manufacturing Dept.' },
    { email: 'delivery@erp.com', role: 'Delivery Dept.' },
    { email: 'customer@erp.com', role: 'Customer (Order Tracker)' },
];

const ROLE_REDIRECTS = {
    root: '/root',
    production: '/dept/production',
    inventory: '/dept/inventory',
    manufacturing: '/dept/manufacturing',
    delivery: '/dept/delivery',
    customer: '/orders',
};

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('hackathon');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const nav = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        try {
            const data = await api.login(email, password);
            login(data);
            nav(ROLE_REDIRECTS[data.role] || '/');
        } catch (err) {
            setError(err.response?.data?.detail || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-backdrop"></div>
            <div className="login-box fade-in-up">
                <div className="login-glass-panel">
                    <div className="login-header">
                        <div className="logo-icon-wrapper">
                            <ShieldCheck size={40} className="logo-icon" />
                        </div>
                        <h1 className="login-title">AgentERP Monitor</h1>
                        <p className="login-subtitle">AI-powered multi-department production system</p>
                    </div>

                    <div className="login-body">
                        {error && (
                            <div className="alert alert-r fade-in flex ic gap1" style={{ marginBottom: '1.5rem', justifyContent: 'center' }}>
                                <ShieldCheck size={16} /> {error}
                            </div>
                        )}
                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label className="input-label"><Mail size={14} /> Department Email</label>
                                <select className="modern-input" value={email} onChange={e => setEmail(e.target.value)} required>
                                    <option value="" disabled>Select your role...</option>
                                    {DEMO_ACCOUNTS.map(a => (
                                        <option key={a.email} value={a.email}>{a.email} ({a.role})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="input-group" style={{ marginTop: '1.5rem' }}>
                                <label className="input-label"><Lock size={14} /> Password</label>
                                <input
                                    type="password"
                                    className="modern-input"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>

                            <button className="btn-modern-login mt3 w-full" type="submit" disabled={loading}>
                                {loading ? <Loader2 size={18} className="spin" /> : <ShieldCheck size={18} />}
                                <span>{loading ? 'Authenticating...' : 'Secure Sign In'}</span>
                            </button>
                        </form>
                    </div>
                </div>

                <div className="login-hint fade-in-up delay-1">
                    <div className="hint-pill">
                        <strong>Demo hint:</strong> Password is <code>hackathon</code>
                    </div>
                </div>
            </div>
        </div>
    );
}
