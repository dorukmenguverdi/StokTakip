import { collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs, onSnapshot, query, orderBy, increment, limit, where } from 'firebase/firestore';
import { db, auth } from '../firebase';

const getUserId = () => {
  const user = auth.currentUser;
  if (!user) throw new Error("Şu anda giriş yapmış bir kullanıcı yok!");
  return user.uid;
};

// --- Ürünler ---
const productsCollection = collection(db, 'products');

export const addProduct = async (productData) => {
  const docRef = await addDoc(productsCollection, { 
    ...productData, 
    userId: getUserId(),
    createdAt: new Date() 
  });
  return docRef.id;
};

export const updateProduct = async (id, data) => {
  const docRef = doc(db, 'products', id);
  return await updateDoc(docRef, data);
};

export const deleteProduct = async (id) => {
  // Önce yetim kalan hareketleri (logları) sil (Cascade delete)
  const q = query(collection(db, 'movements'), where('productId', '==', id));
  const snaps = await getDocs(q);
  snaps.forEach(async (d) => {
    await deleteDoc(d.ref);
  });
  
  // Ardından ürünü sil
  const docRef = doc(db, 'products', id);
  return await deleteDoc(docRef);
};

export const subscribeToProducts = (callback) => {
  const q = query(productsCollection, where('userId', '==', getUserId()), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
};

// --- Stok Hareketleri (Movements) ---
const movementsCollection = collection(db, 'movements');

export const addMovement = async (productId, productName, type, quantity) => {
  // 1. Stok kontrolü: Çıkış ise eksi duruma düşmeyi engelle
  const docRef = doc(db, 'products', productId);
  const snap = await getDoc(docRef);
  if (!snap.exists()) throw new Error("Ürün bulunamadı!");
  
  const currentStock = snap.data().stock || 0;
  if (type === 'Çıkış' && currentStock < Number(quantity)) {
    throw new Error(`Yetersiz Stok! Elinizde sadece ${currentStock} adet var.`);
  }

  // 2. İşlemi kaydet
  const userId = getUserId();
  await addDoc(movementsCollection, {
    productId,
    productName,
    type,
    quantity: Number(quantity),
    userId,
    createdAt: new Date(),
  });

  // 3. Ana stoğu güncelle
  const stockChange = type === 'Giriş' || type === 'İlk Giriş' ? Number(quantity) : -Number(quantity);
  await updateDoc(docRef, {
    stock: increment(stockChange)
  });
};

export const subscribeToMovements = (callback) => {
  const q = query(movementsCollection, where('userId', '==', getUserId()), orderBy('createdAt', 'desc'), limit(15));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
};

// --- Kategoriler ---
const categoriesCollection = collection(db, 'categories');

export const addCategory = async (name) => {
  return await addDoc(categoriesCollection, { 
    name, 
    userId: getUserId(),
    createdAt: new Date() 
  });
};

export const deleteCategory = async (id, name) => {
  // Kategori silinmeden önce kontrol et: O kategoriye ait ürün var mı?
  const q = query(productsCollection, where('userId', '==', getUserId()), where('category', '==', name));
  const snap = await getDocs(q);
  if (!snap.empty) {
    throw new Error(`Silinemez! Bu kategoride henüz ${snap.size} adet ürün bulunuyor.`);
  }

  const docRef = doc(db, 'categories', id);
  return await deleteDoc(docRef);
};

export const subscribeToCategories = (callback) => {
  const q = query(categoriesCollection, where('userId', '==', getUserId()), orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
};
