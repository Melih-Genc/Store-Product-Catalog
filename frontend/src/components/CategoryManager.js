// frontend/src/pages/CategoryManager.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const CategoryManager = () => {
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState({ name: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const API_BASE_URL = 'http://localhost:5000/api';

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            navigate('/admin/login');
            return;
        }
        fetchCategories();
    }, [navigate]);

    const fetchCategories = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${API_BASE_URL}/categories`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setCategories(data.data || []);
        } catch (err) {
            setError('Kategoriler yüklenemedi: ' + err.message);
            console.error('Kategori yükleme hatası:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!newCategory.name) {
            setError('Kategori adı gereklidir');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/categories`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify({
                    name: newCategory.name
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Kategori eklenemedi');
            }

            const data = await response.json();
            setNewCategory({ name: '' });
            setError('');
            await fetchCategories();
        } catch (err) {
            setError('Kategori eklenemedi: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCategory = async (categoryId) => {
        if (!window.confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Kategori silinemedi');
            }

            await fetchCategories();
        } catch (err) {
            setError('Kategori silinemedi: ' + err.message);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
    };

    return (
        <div className="admin-container">
            <header>
                <h1>Kategori Yönetimi</h1>
                <div>
                    <button
                        onClick={() => navigate('/admin/dashboard')}
                        style={{marginRight: '10px', backgroundColor: '#4e73df'}}
                    >
                        Ürünlere Dön
                    </button>
                    <button onClick={handleLogout}>
                        Çıkış Yap
                    </button>
                </div>
            </header>

            {error && <div className="error-message">{error}</div>}

            <section className="category-management">
                <div className="category-form">
                    <h2>Yeni Kategori Ekle</h2>
                    <form onSubmit={handleAddCategory} className="add-category-form">
                        <input
                            type="text"
                            value={newCategory.name}
                            onChange={(e) => setNewCategory({ name: e.target.value })}
                            placeholder="Kategori adı girin"
                            disabled={loading}
                        />
                        <button type="submit" disabled={loading}>
                            {loading ? 'Ekleniyor...' : 'Kategori Ekle'}
                        </button>
                    </form>
                </div>

                <div className="categories-list">
                    <h3>Mevcut Kategoriler ({categories.length})</h3>

                    {loading ? (
                        <p className="loading-state">Yükleniyor...</p>
                    ) : categories.length === 0 ? (
                        <p className="empty-state">Henüz kategori bulunmamaktadır.</p>
                    ) : (
                        <div className="category-grid">
                            {categories.map(category => (
                                <div key={category._id} className="category-card">
                                    <h4>{category.name}</h4>
                                    <p>Ürün Sayısı: {category.productCount || 0}</p>
                                    <p>Oluşturulma: {new Date(category.createdAt).toLocaleDateString('tr-TR')}</p>
                                    <button
                                        onClick={() => handleDeleteCategory(category._id)}
                                        className="delete-category-btn"
                                        disabled={loading}
                                    >
                                        Kategoriyi Sil
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default CategoryManager;