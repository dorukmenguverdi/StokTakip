import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, LogOut } from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';

// --- Sahte Sayfalar (Geçici) ---
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Login from './pages/Login';

// Layout Bileşeni
const AdminLayout = ({ children }) => {
  const location = useLocation();
  
  const menuItems = [
    { path: '/', name: 'Panel', icon: <LayoutDashboard size={20} /> },
    { path: '/products', name: 'Ürünler', icon: <Package size={20} /> },
    { path: '/categories', name: 'Kategoriler', icon: <Tags size={20} /> },
  ];

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div style={{ padding: '20px 10px', marginBottom: '20px' }}>
          <h2 style={{ color: 'var(--color-primary)' }}>StokTakip</h2>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Envanter Yönetimi</p>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          {menuItems.map(item => (
            <Link 
              key={item.path} 
              to={item.path}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 16px', borderRadius: '8px',
                backgroundColor: location.pathname === item.path ? 'var(--color-primary)' : 'transparent',
                color: location.pathname === item.path ? 'white' : 'var(--color-text-main)',
                transition: 'all 0.2s',
                fontWeight: 500
              }}
            >
              {item.icon} {item.name}
            </Link>
          ))}
        </nav>

        <div style={{ marginTop: 'auto' }}>
          <button className="btn btn-outline" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={18} /> Çıkış Yap
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100vh'}}>Yükleniyor...</div>;

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <Login /> : <Navigate to="/" />} 
        />
        
        <Route path="/" element={
          user ? <AdminLayout><Dashboard /></AdminLayout> : <Navigate to="/login" />
        } />
        
        <Route path="/products" element={
          user ? <AdminLayout><Products /></AdminLayout> : <Navigate to="/login" />
        } />
        
        <Route path="/categories" element={
          user ? <AdminLayout><Categories /></AdminLayout> : <Navigate to="/login" />
        } />
      </Routes>
    </Router>
  );
}

export default App;
