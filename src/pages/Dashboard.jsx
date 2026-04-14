import React, { useState, useEffect } from 'react';
import { Package, Tag, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { subscribeToProducts, subscribeToCategories, subscribeToMovements } from '../services/firebaseService';

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentMovements, setRecentMovements] = useState([]);

  useEffect(() => {
    const unsubP = subscribeToProducts(setProducts);
    const unsubC = subscribeToCategories(setCategories);
    const unsubM = subscribeToMovements(setRecentMovements);
    return () => { unsubP(); unsubC(); unsubM(); };
  }, []);

  const lowStockCount = products.filter(p => p.stock <= 5).length;

  const stats = [
    { title: 'Toplam Ürün Çeşidi', value: products.length, icon: <Package size={24} color="var(--color-primary)" />, bg: 'rgba(141, 169, 196, 0.1)' },
    { title: 'Kategori Sayısı', value: categories.length, icon: <Tag size={24} color="var(--color-success)" />, bg: 'rgba(181, 228, 140, 0.2)' },
    { title: 'Kritik Azalan Ürünler', value: lowStockCount, icon: <AlertTriangle size={24} color="var(--color-danger)" />, bg: 'rgba(255, 179, 186, 0.2)' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Panel</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Stok durumunuzun genel özeti</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ padding: '16px', borderRadius: 'var(--radius-lg)', backgroundColor: stat.bg }}>
              {stat.icon}
            </div>
            <div>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginBottom: '4px' }}>{stat.title}</p>
              <h3 style={{ fontSize: '28px' }}>{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Son Hareketler (Alım/Satım)</h3>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>İşlem Tipi</th>
                <th>Ürün Adı</th>
                <th>Miktar</th>
                <th>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {recentMovements.map(mov => (
                <tr key={mov.id}>
                  <td>
                    <span className={`badge ${mov.type === 'Giriş' || mov.type === 'İlk Giriş' ? 'badge-success' : 'badge-warning'}`}>
                      {mov.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{mov.productName}</td>
                  <td>{mov.type === 'Giriş' || mov.type === 'İlk Giriş' ? '+' : '-'}{mov.quantity}</td>
                  <td style={{ color: 'var(--color-text-muted)' }}>
                    {mov.createdAt ? new Date(mov.createdAt.seconds * 1000).toLocaleString('tr-TR') : 'Şimdi'}
                  </td>
                </tr>
              ))}
              {recentMovements.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Henüz hiçbir stok hareketi yok.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
