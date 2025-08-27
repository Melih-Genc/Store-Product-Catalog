import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CustomerPage.css';

const CustomerPage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [lastUpdate, setLastUpdate] = useState(Date.now());

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, [lastUpdate]); // lastUpdate değiştiğinde yeniden fetch et

    const fetchProducts = async () => {
        try {
            setLoading(true);
            // Önbelleği bypass etmek için timestamp ekle
            const timestamp = new Date().getTime();
            const response = await axios.get(`http://localhost:5000/api/products?t=${timestamp}`);
            setProducts(response.data.data || []);
            setError('');
        } catch (err) {
            console.error('Ürünler yüklenemedi:', err);
            setError('Ürünler yüklenirken bir hata oluştu');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            // Önbelleği bypass etmek için timestamp ekle
            const timestamp = new Date().getTime();
            const response = await axios.get(`http://localhost:5000/api/categories?t=${timestamp}`);
            setCategories(response.data.data || []);
        } catch (err) {
            console.error('Kategoriler yüklenemedi:', err);
        }
    };

    const handleGoBack = () => {
        window.history.back();
    };

    const handleRefresh = () => {
        setLastUpdate(Date.now()); // State'i güncelleyerek useEffect'i tetikle
    };

    const openProductLink = (link, productName) => {
        if (link) {
            window.open(link, '_blank', 'noopener,noreferrer');
        } else {
            alert(`${productName} için link bulunmamaktadır.`);
        }
    };

    // Kategoriye göre filtreleme
    const filteredProducts = selectedCategory === 'all'
        ? products
        : products.filter(product => product.category === selectedCategory);

    // Kategori ismini bulma yardımcı fonksiyonu
    const getCategoryName = (categoryId) => {
        const category = categories.find(cat => cat._id === categoryId);
        return category ? category.name : 'Kategorisiz';
    };

    if (loading) {
        return (
            <div className="customer-container">
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Ürünler yükleniyor...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="customer-container">
                <div className="error-container">
                    <h2>❌ Hata</h2>
                    <p>{error}</p>
                    <button onClick={handleRefresh} className="retry-btn">
                        🔄 Tekrar Dene
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="customer-container">
            {/* Çiçek Dekorasyonları */}
            <div className="flower-decoration top-left">🌸</div>
            <div className="flower-decoration top-right">🌺</div>
            <div className="flower-decoration bottom-left">🌷</div>
            <div className="flower-decoration bottom-right">🌹</div>

            <div className="customer-content">
                <header className="customer-header">
                    <button
                        onClick={handleGoBack}
                        className="back-button"
                    >
                        ← Geri
                    </button>
                    <h1>🏪 Ürün Kataloğu</h1>
                    <div className="header-placeholder">
                        <button onClick={handleRefresh} className="refresh-btn-small">
                            🔄
                        </button>
                    </div>
                </header>

                {/* Yenileme Butonu */}
                <div className="refresh-section">
                    <button onClick={handleRefresh} className="refresh-btn">
                        🔄 Sayfayı Yenile ({products.length} ürün)
                    </button>
                </div>

                {/* Kategori Filtreleme */}
                <div className="category-filter-section">
                    <div className="filter-header">
                        <h3>🔍 Kategori Filtresi</h3>
                    </div>
                    <div className="filter-controls">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="category-select"
                        >
                            <option value="all">📦 Tüm Kategoriler ({products.length})</option>
                            {categories.map(category => (
                                <option key={category._id} value={category._id}>
                                    {category.name} ({products.filter(p => p.category === category._id).length})
                                </option>
                            ))}
                            <option value="uncategorized">❓ Kategorisiz ({products.filter(p => !p.category).length})</option>
                        </select>

                        <div className="filter-info">
                            <span className="active-filter">
                                {selectedCategory === 'all'
                                    ? 'Tüm ürünler gösteriliyor'
                                    : selectedCategory === 'uncategorized'
                                        ? 'Kategorisiz ürünler gösteriliyor'
                                        : `${getCategoryName(selectedCategory)} kategorisi gösteriliyor`
                                }
                            </span>
                        </div>
                    </div>
                </div>

                <div className="products-count">
                    {selectedCategory === 'all'
                        ? `Toplam ${products.length} ürün bulunmaktadır`
                        : selectedCategory === 'uncategorized'
                            ? `${products.filter(p => !p.category).length} kategorisiz ürün bulunmaktadır`
                            : `${filteredProducts.length} ürün bulunmaktadır (${getCategoryName(selectedCategory)})`
                    }
                </div>

                <div className="product-grid">
                    {filteredProducts.length === 0 ? (
                        <div className="no-products">
                            <h3>📦 Ürün bulunamadı</h3>
                            <p>
                                {selectedCategory === 'all'
                                    ? 'Henüz hiç ürün eklenmemiş.'
                                    : selectedCategory === 'uncategorized'
                                        ? 'Kategorisiz ürün bulunmamaktadır.'
                                        : 'Bu kategoride henüz ürün bulunmamaktadır.'
                                }
                            </p>
                            {selectedCategory !== 'all' && (
                                <button
                                    onClick={() => setSelectedCategory('all')}
                                    className="view-all-btn"
                                >
                                    Tüm Ürünleri Görüntüle
                                </button>
                            )}
                            <button onClick={handleRefresh} className="refresh-btn">
                                🔄 Yenile
                            </button>
                        </div>
                    ) : (
                        filteredProducts.map(product => (
                            <div key={product._id} className="product-card">
                                <div className="product-image">
                                    <img
                                        src={`http://localhost:5000${product.imagePath}?t=${lastUpdate}`}
                                        alt={product.name}
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/300x200?text=Resim+Yok';
                                        }}
                                    />
                                    {product.category && (
                                        <span className="product-category-badge">
                                            {getCategoryName(product.category)}
                                        </span>
                                    )}
                                </div>

                                <div className="product-info">
                                    <h3 className="product-name">{product.name}</h3>
                                    <p className="product-description">
                                        {product.description || 'Açıklama bulunmamaktadır'}
                                    </p>

                                    {product.category && (
                                        <div className="product-category">
                                            <strong>Kategori:</strong> {getCategoryName(product.category)}
                                        </div>
                                    )}

                                    <div className="product-price">
                                        ₺{parseFloat(product.price).toFixed(2)}
                                    </div>

                                    <button
                                        onClick={() => openProductLink(product.link, product.name)}
                                        className={`product-link-btn ${product.link ? 'has-link' : 'no-link'}`}
                                        title={product.link ? product.link : 'Link bulunmuyor'}
                                        disabled={!product.link}
                                    >
                                        {product.link ? '🔗 Ürün Linki' : '❌ Link Yok'}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <footer className="customer-footer">
                    <p>© 2025 Mağaza Kataloğu - Tüm hakları saklıdır</p>
                    <p>Son güncelleme: {new Date(lastUpdate).toLocaleTimeString('tr-TR')}</p>
                </footer>
            </div>
        </div>
    );
};

export default CustomerPage;