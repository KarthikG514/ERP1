import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import Login from './pages/Login';
import RootDashboard from './pages/RootDashboard';
import DeptPortal from './pages/DeptPortal';
import OrdersPage from './pages/OrdersPage';
import CreateOrder from './pages/CreateOrder';

const DEPT_DEFAULT = {
  root: '/root',
  production: '/dept/production',
  manufacturing: '/dept/manufacturing',
  packing: '/dept/packing',
  dispatch: '/dept/dispatch',
  customer: '/orders',
};

function Protected() {
  const { auth } = useAuth();
  if (!auth) return <Navigate to="/login" replace />;

  return (
    <div className="layout">
      <Sidebar />
      <div className="content-area">
        <TopNav />
        <main className="main">
          <Routes>
            <Route path="/" element={<Navigate to={DEPT_DEFAULT[auth.role] || '/orders'} replace />} />
            <Route path="/root" element={auth.role === 'root' ? <RootDashboard /> : <Navigate to="/" />} />
            <Route path="/dept/:dept" element={<DeptPortal />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/create-order" element={<CreateOrder />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginGate />} />
          <Route path="/*" element={<Protected />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

function LoginGate() {
  const { auth } = useAuth();
  if (auth) return <Navigate to="/" replace />;
  return <Login />;
}

export default App;
