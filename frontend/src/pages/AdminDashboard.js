import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [newProduct, setNewProduct] = useState({
        name: '',
        price: '',
        description: '',
        link: '',
        image: null,
        preview: '',
        category: ''
    });
    const [newCategory, setNewCategory] = useState({
        name: ''
    });
    const [loading, setLoading] = useState(false);
    const [categoryLoading, setCategoryLoading] = useState(false);
    const [error, setError] = useState('');
    const [categoryError, setCategoryError] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [categoryProducts, setCategoryProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            navigate('/admin/login');
            return;
        }
        fetchProducts();
        fetchCategories();
    }, [navigate]);

    const fetchProducts = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('http://localhost:5000/api/products', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            const productsData = response.data.data || [];
            setProducts(productsData);
        } catch (err) {
            console.error('Ürünler yüklenemedi:', err);
            setError('Ürünler yüklenemedi');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/categories', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            const categoriesData = response.data.data || [];
            setCategories(categoriesData);
        } catch (err) {
            console.error('Kategoriler yüklenemedi:', err);
            setError('Kategoriler yüklenemedi');
            setCategories([]);
        }
    };

    const fetchCategoryProducts = async (categoryId) => {
        setProductsLoading(true);
        try {
            const response = await axios.get(`http://localhost:5000/api/categories/${categoryId}/products`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            const products = response.data.data.products || [];
            setCategoryProducts(products);
            return products;
        } catch (err) {
            console.error('Kategori ürünleri yüklenemedi:', err);
            setCategoryProducts([]);
            return [];
        } finally {
            setProductsLoading(false);
        }
    };

    const handleCategorySelect = async (category) => {
        setSelectedCategory(category);
        await fetchCategoryProducts(category._id);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('Sadece JPG, PNG veya GIF dosyaları yükleyebilirsiniz');
                e.target.value = '';
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                setError('Dosya boyutu 5MB\'dan küçük olmalıdır');
                e.target.value = '';
                return;
            }

            setNewProduct({
                ...newProduct,
                image: file,
                preview: URL.createObjectURL(file)
            });
            setError('');
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!newProduct.name || !newProduct.price) {
            setError('Ürün adı ve fiyat gereklidir');
            setLoading(false);
            return;
        }

        if (!newProduct.image) {
            setError('Ürün görseli seçmelisiniz');
            setLoading(false);
            return;
        }

        try {
            const formData = new FormData();
            formData.append('name', newProduct.name);
            formData.append('price', newProduct.price);
            formData.append('description', newProduct.description);
            formData.append('link', newProduct.link);
            formData.append('image', newProduct.image);

            if (newProduct.category) {
                formData.append('category', newProduct.category);
            }

            const response = await axios.post(
                'http://localhost:5000/api/products',
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (response.data.success) {
                setNewProduct({
                    name: '',
                    price: '',
                    description: '',
                    link: '',
                    image: null,
                    preview: '',
                    category: ''
                });
                await fetchProducts();

                // Eğer bir kategori seçiliyse, ürün listesini güncelle
                if (selectedCategory) {
                    await fetchCategoryProducts(selectedCategory._id);
                }
            }
        } catch (err) {
            setError('Ürün eklenemedi: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (e) => {
        e.preventDefault();
        setCategoryLoading(true);
        setCategoryError('');

        if (!newCategory.name) {
            setCategoryError('Kategori adı gereklidir');
            setCategoryLoading(false);
            return;
        }

        try {
            const response = await axios.post(
                'http://localhost:5000/api/categories',
                { name: newCategory.name },
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.success) {
                setNewCategory({ name: '' });
                setCategoryError('');
                await fetchCategories();
            }
        } catch (err) {
            setCategoryError('Kategori eklenemedi: ' + (err.response?.data?.error || err.message));
        } finally {
            setCategoryLoading(false);
        }
    };

    const handleDeleteProduct = async (productId, productName) => {
        if (!window.confirm(`${productName} ürününü silmek istediğinize emin misiniz?`)) return;

        setLoading(true);
        try {
            await axios.delete(`http://localhost:5000/api/products/${productId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            await fetchProducts();

            // Eğer bir kategori seçiliyse, ürün listesini güncelle
            if (selectedCategory) {
                await fetchCategoryProducts(selectedCategory._id);
            }
        } catch (err) {
            setError('Ürün silinemedi: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCategory = async (categoryId, categoryName) => {
        if (!window.confirm(`${categoryName} kategorisini silmek istediğinize emin misiniz?`)) return;

        try {
            await axios.delete(`http://localhost:5000/api/categories/${categoryId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            await fetchCategories();

            // Eğer silinen kategori seçiliyse, seçimi temizle
            if (selectedCategory && selectedCategory._id === categoryId) {
                setSelectedCategory(null);
                setCategoryProducts([]);
            }
        } catch (err) {
            setCategoryError('Kategori silinemedi: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
    };

    return (
        <div className="admin-container">
            <header>
                <h1>Yönetici Paneli</h1>
                <button onClick={handleLogout} disabled={loading}>
                    Çıkış Yap
                </button>
            </header>

            <div className="admin-sections">
                {/* Kategori Bölümü */}
                <section className="admin-section">
                    <h2>Kategori Oluştur</h2>

                    <div className="category-form">
                        <form onSubmit={handleAddCategory}>
                            <div className="form-group">
                                <label>Kategori Adı</label>
                                <input
                                    type="text"
                                    value={newCategory.name}
                                    onChange={(e) => setNewCategory({name: e.target.value})}
                                    required
                                    disabled={categoryLoading}
                                    placeholder="Yeni kategori adı girin"
                                />
                            </div>

                            <button type="submit" disabled={categoryLoading}>
                                {categoryLoading ? 'Ekleniyor...' : 'Kategori Oluştur'}
                            </button>
                        </form>
                    </div>

                    <div className="form-group">
                        <h3>Mevcut Kategoriler</h3>
                        {categoryLoading ? (
                            <p>Yükleniyor...</p>
                        ) : !Array.isArray(categories) || categories.length === 0 ? (
                            <p>Henüz kategori bulunmamaktadır.</p>
                        ) : (
                            <div className="category-list">
                                {categories.map(category => (
                                    <div key={category._id} className="category-item">
                                        <div
                                            className={`category-info ${selectedCategory && selectedCategory._id === category._id ? 'selected' : ''}`}
                                            onClick={() => handleCategorySelect(category)}
                                        >
                                            <span className="category-name">{category.name}</span>
                                            <span className="product-count">({category.productCount || 0} ürün)</span>
                                        </div>
                                        <button
                                            className="delete-category-btn"
                                            onClick={() => handleDeleteCategory(category._id, category.name)}
                                            disabled={categoryLoading}
                                        >
                                            Sil
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                <div className="section-divider"></div>

                {/* Ürün Bölümü */}
                <section className="admin-section">
                    <h2>Ürün Ekle</h2>

                    <form onSubmit={handleAddProduct}>
                        <div className="form-group">
                            <label>Ürün Resmi</label>
                            <div className="file-input-container">
                                <input
                                    type="file"
                                    id="product-image"
                                    accept="image/jpeg,image/png,image/gif"
                                    onChange={handleImageChange}
                                    className="file-input"
                                    disabled={loading}
                                />
                                <label htmlFor="product-image" className="file-input-label">
                                    📁 {newProduct.image ? 'Dosya Seçildi' : 'Dosya Seç'}
                                </label>
                            </div>
                            <div className="file-info-text">{newProduct.image ? 'Dosya seçildi' : 'Dosya seçilmedi'}</div>

                            {newProduct.preview && (
                                <div className="image-preview-container">
                                    <img
                                        src={newProduct.preview}
                                        alt="Ürün önizleme"
                                        className="image-preview"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Ürün Adı</label>
                            <input
                                type="text"
                                value={newProduct.name}
                                onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                                required
                                disabled={loading}
                                placeholder="Ürün adını girin"
                            />
                        </div>

                        <div className="form-group">
                            <label>Fiyat</label>
                            <input
                                type="number"
                                value={newProduct.price}
                                onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                                min="0"
                                step="0.01"
                                required
                                disabled={loading}
                                placeholder="0.00"
                            />
                        </div>

                        <div className="form-group">
                            <label>Açıklama</label>
                            <textarea
                                value={newProduct.description}
                                onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                                disabled={loading}
                                rows="3"
                                placeholder="Ürün açıklamasını girin (isteğe bağlı)"
                            />
                        </div>

                        <div className="form-group">
                            <label>Ürün Bağlantısı (https://...)</label>
                            <input
                                type="url"
                                value={newProduct.link}
                                onChange={(e) => setNewProduct({...newProduct, link: e.target.value})}
                                disabled={loading}
                                placeholder="https://example.com/urun"
                            />
                        </div>

                        <div className="form-group">
                            <label>Kategori Seçin</label>
                            <select
                                value={newProduct.category}
                                onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                                disabled={loading || categories.length === 0}
                            >
                                <option value="">Kategori Seçin</option>
                                {categories.map(category => (
                                    <option key={category._id} value={category._id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            {categories.length === 0 && (
                                <small className="text-muted">Henüz kategori bulunmamaktadır.</small>
                            )}
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? 'Ekleniyor...' : 'Ürünü Ekle'}
                        </button>
                    </form>
                </section>
            </div>

            {/* Kategori Ürünleri Bölümü - YENİ EKLENDİ */}
            {selectedCategory && (
                <section className="admin-section category-products-section">
                    <h2>{selectedCategory.name} Kategorisindeki Ürünler</h2>

                    {productsLoading ? (
                        <p>Ürünler yükleniyor...</p>
                    ) : categoryProducts.length === 0 ? (
                        <p>Bu kategoride henüz ürün bulunmamaktadır.</p>
                    ) : (
                        <div className="products-grid">
                            {categoryProducts.map(product => (
                                <div key={product._id} className="product-card">
                                    <div className="product-image">
                                        <img
                                            src={`http://localhost:5000${product.imagePath}`}
                                            alt={product.name}
                                            onError={(e) => {
                                                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zNWVtIj5Hw7ZyZWwgWW9rPC90ZXh0Pjwvc3ZnPg==';
                                            }}
                                        />
                                    </div>
                                    <div className="product-details">
                                        <h3>{product.name}</h3>
                                        <p className="price">₺{parseFloat(product.price).toFixed(2)}</p>
                                        {product.description && (
                                            <p className="description">{product.description}</p>
                                        )}
                                        {product.link && (
                                            <p className="product-link">
                                                <a href={product.link} target="_blank" rel="noopener noreferrer">
                                                    Ürün Linki
                                                </a>
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => handleDeleteProduct(product._id, product.name)}
                                        className="delete-btn"
                                        disabled={loading}
                                    >
                                        Sil
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {error && <div className="error-message">{error}</div>}
            {categoryError && <div className="error-message">{categoryError}</div>}
        </div>
    );
};

export default AdminDashboard;