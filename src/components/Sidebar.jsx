import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, ShieldAlert, Factory, Package,
    Wrench, Truck, PlusCircle, LogOut, ListOrdered
} from 'lucide-react';

const NAV = {
    root: [
        { label: 'Dashboard', path: '/root', icon: LayoutDashboard },
        { label: 'All Orders', path: '/orders', icon: ListOrdered },
        { label: 'Create Order', path: '/create-order', icon: PlusCircle },
        { label: 'Planning', path: '/dept/production', icon: Factory },
        { label: 'Production', path: '/dept/manufacturing', icon: Wrench },
        { label: 'Packing', path: '/dept/packing', icon: Package },
        { label: 'Dispatch', path: '/dept/dispatch', icon: Truck },
    ],
    production: [{ label: 'Planning Portal', path: '/dept/production', icon: Factory }],
    manufacturing: [{ label: 'Production Portal', path: '/dept/manufacturing', icon: Wrench }],
    packing: [{ label: 'Packing Portal', path: '/dept/packing', icon: Package }],
    dispatch: [{ label: 'Dispatch Portal', path: '/dept/dispatch', icon: Truck }],
    customer: [
        { label: 'Track Orders', path: '/orders', icon: ListOrdered },
        { label: 'Create Order', path: '/create-order', icon: PlusCircle },
    ],
};

export default function Sidebar() {
    const { auth, logout } = useAuth();
    const loc = useLocation();
    const nav = useNavigate();
    const role = auth?.role || 'customer';
    const items = NAV[role] || [];

    const handleLogout = () => { logout(); nav('/login'); };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: 'var(--primary)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center'
                }}>
                    <ShieldAlert size={18} color="#fff" />
                </div>
                <span style={{ lineHeight: 1.2 }}>
                    <span style={{ fontWeight: 800, fontSize: '.9rem', color: 'var(--text)' }}>
                        AgentERP
                    </span>
                    <br />
                    <span style={{ fontSize: '.65rem', fontWeight: 500, color: 'var(--muted)', textTransform: 'capitalize' }}>
                        {role} Portal
                    </span>
                </span>
            </div>

            <div className="sidebar-section-label">Navigation</div>

            {items.map(({ label, path, icon: Icon }) => (
                <Link
                    key={path}
                    to={path}
                    className={`nav-link ${loc.pathname === path ? 'active' : ''}`}
                >
                    <Icon size={17} />
                    {label}
                </Link>
            ))}

            <div className="sidebar-footer">
                <div style={{ padding: '.5rem .75rem', fontSize: '.75rem', color: 'var(--muted)', marginBottom: '.5rem' }}>
                    Signed in as<br />
                    <strong style={{ color: 'var(--text)' }}>{auth?.email}</strong>
                </div>
                <button className="nav-link" onClick={handleLogout}>
                    <LogOut size={17} /> Sign Out
                </button>
            </div>
        </aside>
    );
}
