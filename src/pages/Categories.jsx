import React, { useState, useEffect } from 'react';
import { Plus, Tags, Trash2 } from 'lucide-react';
import { subscribeToCategories, addCategory, deleteCategory } from '../services/firebaseService';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToCategories(setCategories);
    return () => unsubscribe();
  }, []);

  const handleAdd = async () => {
    if(!newCatName.trim()) return;
    await addCategory(newCatName);
    setNewCatName('');
    setIsAdding(false);
  };

  const handleDelete = async (cat) => {
    if (window.confirm(`${cat.name} kategorisini silmek istediğinize emin misiniz?`)) {
      try {
        await deleteCategory(cat.id, cat.name);
      } catch (error) {
        alert(error.message); // Örn: Bu kategoride henüz 5 ürün bulunuyor uyarısı
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Kategoriler</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Ürün kategorileriniz</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsAdding(!isAdding)}>
          <Plus size={18} /> Yeni Kategori
        </button>
      </div>

      {isAdding && (
        <div className="glass-card" style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <input 
            className="input-field" 
            placeholder="Kategori Adı..." 
            value={newCatName} 
            onChange={e => setNewCatName(e.target.value)} 
          />
          <button className="btn btn-primary" onClick={handleAdd}>Ekle</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {categories.map(cat => (
          <div key={cat.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ padding: '12px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(141, 169, 196, 0.1)' }}>
                <Tags size={20} color="var(--color-primary)" />
              </div>
              <div>
                <h4 style={{ margin: 0 }}>{cat.name}</h4>
              </div>
            </div>
            
            <button className="btn btn-outline" style={{ padding: '8px', color: 'var(--color-danger)', borderColor: 'transparent' }} onClick={() => handleDelete(cat)}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
