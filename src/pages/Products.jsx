import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, ArrowUpDown } from 'lucide-react';
import { subscribeToProducts, addProduct, updateProduct, deleteProduct, subscribeToCategories, addMovement } from '../services/firebaseService';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: '', category: '', stock: 0, buyPrice: 0, sellPrice: 0 });
  
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Hareket Modalı için state
  const [activeMovementProduct, setActiveMovementProduct] = useState(null);
  const [movementType, setMovementType] = useState('Giriş');
  const [movementQty, setMovementQty] = useState('');

  useEffect(() => {
    const unsubProducts = subscribeToProducts(setProducts);
    const unsubCategories = subscribeToCategories(setCategories);
    return () => { unsubProducts(); unsubCategories(); };
  }, []);

  const handleAddOrEdit = async () => {
    setErrorMsg('');
    if(!newProduct.name || !newProduct.category) {
      setErrorMsg('Ürün adı ve kategori boş bırakılamaz!');
      return;
    }

    try {
      if (editingId) {
        // Sadece diğer alanları güncelle (stok hariç, stoğu hareketlerden yöneteceğiz)
        await updateProduct(editingId, {
          name: newProduct.name,
          category: newProduct.category,
          buyPrice: Number(newProduct.buyPrice),
          sellPrice: Number(newProduct.sellPrice)
        });
      } else {
        // Yeni ürün ekle
        const pId = await addProduct({
          name: newProduct.name,
          category: newProduct.category,
          stock: 0, // Stoğu başlangıçta 0 veriyoruz, sonra ilk girişi kaydedeceğiz
          buyPrice: Number(newProduct.buyPrice),
          sellPrice: Number(newProduct.sellPrice)
        });

        // Eğer başlangıç stoğu belirtilmişse muhasebesini kaydet
        if (Number(newProduct.stock) > 0) {
          await addMovement(pId, newProduct.name, 'İlk Giriş', newProduct.stock);
        }
      }

      setNewProduct({ name: '', category: '', stock: 0, buyPrice: 0, sellPrice: 0 });
      setIsAdding(false);
      setEditingId(null);
    } catch (error) {
      setErrorMsg(error.message);
    }
  };

  const handleMovementSubmit = async () => {
    setErrorMsg('');
    if (!movementQty || Number(movementQty) <= 0) return;
    try {
      await addMovement(activeMovementProduct.id, activeMovementProduct.name, movementType, movementQty);
      setActiveMovementProduct(null);
      setMovementQty('');
    } catch (err) {
      alert(err.message); // Negatif stok vs hatalarında patlayan hata
    }
  };

  const startEditing = (p) => {
    setNewProduct({ name: p.name, category: p.category, stock: '-', buyPrice: p.buyPrice, sellPrice: p.sellPrice });
    setEditingId(p.id);
    setIsAdding(true);
    setErrorMsg('');
  };

  const filteredProducts = products.filter(p => {
    return (filterCat === '' || p.category === filterCat) &&
           (p.name.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Ürünler</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Tüm ürünlerinizi ve stokları yönetin</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setIsAdding(!isAdding); setEditingId(null); setNewProduct({ name: '', category: '', stock: 0, buyPrice: 0, sellPrice: 0 }); }}>
          <Plus size={18} /> Yeni Ürün Ekle
        </button>
      </div>

      {isAdding && (
        <div className="glass-card" style={{ marginBottom: '24px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h4>{editingId ? 'Ürünü Düzenle' : 'Yeni Ürün Kartı'}</h4>
          {errorMsg && <div style={{color:'var(--color-danger)', fontSize:'13px'}}>{errorMsg}</div>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <input className="input-field" style={{ flex: 2 }} placeholder="Ürün Adı" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
            <select className="input-field" style={{ flex: 1 }} value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
              <option value="" disabled>Kategori Seçin</option>
              {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <input type="text" className="input-field" style={{ width: '100px' }} placeholder="Stok" value={editingId ? 'Kilitli' : (newProduct.stock || '')} disabled={!!editingId} onChange={e => !editingId && setNewProduct({...newProduct, stock: e.target.value})} title={editingId ? 'Stoklar sadece butonla düşülebilir' : ''} />
            <input type="number" className="input-field" style={{ width: '120px' }} placeholder="Alış F." value={newProduct.buyPrice || ''} onChange={e => setNewProduct({...newProduct, buyPrice: e.target.value})} />
            <input type="number" className="input-field" style={{ width: '120px' }} placeholder="Satış F." value={newProduct.sellPrice || ''} onChange={e => setNewProduct({...newProduct, sellPrice: e.target.value})} />
            <button className="btn btn-primary" onClick={handleAddOrEdit}>{editingId ? 'Güncelle' : 'Kaydet'}</button>
            <button className="btn btn-outline" onClick={() => {setIsAdding(false); setEditingId(null);}}>İptal</button>
          </div>
        </div>
      )}

      {/* Stok Hareketi Modalı */}
      {activeMovementProduct && (
        <div className="glass-card" style={{ marginBottom: '24px', padding: '20px', backgroundColor: 'var(--color-secondary)', border: '2px solid var(--color-primary)' }}>
          <h4 style={{ marginBottom: '16px', color: 'var(--color-primary)' }}>Stok Hareketi: {activeMovementProduct.name}</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <select className="input-field" value={movementType} onChange={e => setMovementType(e.target.value)}>
              <option value="Giriş">Giriş Yap (Mal Alımı)</option>
              <option value="Çıkış">Çıkış Yap (Satış/Eksilme)</option>
            </select>
            <input type="number" className="input-field" placeholder="Miktar" value={movementQty} onChange={e => setMovementQty(e.target.value)} />
            <button className="btn btn-primary" onClick={handleMovementSubmit}>İşlemi Tamamla</button>
            <button className="btn btn-outline" onClick={() => setActiveMovementProduct(null)}>Vazgeç</button>
          </div>
        </div>
      )}

      <div className="glass-card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div className="input-group" style={{ margin: 0, flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--color-text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              placeholder="Ürün adı ara..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '40px' }}
            />
          </div>
          <select className="input-field" style={{ width: '200px', margin: 0 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">Tüm Kategoriler</option>
            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div className="glass-card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Ürün Adı</th>
                <th>Kategori</th>
                <th>Stok</th>
                <th>Alış/Satış</th>
                <th style={{ textAlign: 'right' }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id}>
                  <td style={{ fontWeight: 500 }}>{product.name}</td>
                  <td><span className="badge" style={{ backgroundColor: 'var(--color-bg)' }}>{product.category}</span></td>
                  <td>
                    <span style={{ color: product.stock <= 5 ? 'var(--color-danger)' : 'inherit', fontWeight: product.stock <= 5 ? 600 : 400 }}>
                      {product.stock}
                    </span>
                  </td>
                  <td>₺{product.buyPrice} / ₺{product.sellPrice}</td>
                  <td style={{ textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button className="btn btn-outline" style={{ padding: '6px', color: 'var(--color-primary)', borderColor: 'var(--color-primary)' }} title="Stok Ekle/Çıkar" onClick={() => setActiveMovementProduct(product)}>
                      <ArrowUpDown size={16} /> Stok
                    </button>
                    <button className="btn btn-outline" style={{ padding: '6px' }} title="Düzenle" onClick={() => startEditing(product)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn btn-outline" style={{ padding: '6px', color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} title="Sil" onClick={() => { if(window.confirm('Emin misiniz? Geçmiş tüm işlemleriyle silinecektir.')) deleteProduct(product.id) }}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Mevcut aramanıza uygun ürün bulunamadı.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Products;
