import { Search, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function TopNav() {
    const { auth } = useAuth();
    const name = auth?.name || 'User';
    const role = auth?.role || 'user';
    const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

    return (
        <header className="topnav">
            <div className="topnav-search">
                <Search size={16} />
                <input type="text" placeholder="Search orders, customers, departments…" />
            </div>

            <div className="topnav-actions">
                <button className="topnav-icon-btn" title="Notifications">
                    <Bell size={18} />
                    <span className="topnav-badge">3</span>
                </button>

                <div className="topnav-user">
                    <div className="topnav-avatar">{initials}</div>
                    <div className="topnav-user-info">
                        <div className="topnav-user-name">{name}</div>
                        <div className="topnav-user-role">{role}</div>
                    </div>
                </div>
            </div>
        </header>
    );
}
