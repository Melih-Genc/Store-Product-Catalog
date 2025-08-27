// frontend/src/components/AddProductModal.js
import { useState } from 'react';
import axios from 'axios';

export default function AddProductModal({ onClose, onProductAdded }) {
    const [product, setProduct] = useState({
        name: '',
        price: '',
        description: '',
        image: null,
        preview: ''
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setProduct({
            ...product,
            image: file,
            preview: URL.createObjectURL(file)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', product.name);
        formData.append('price', product.price);
        formData.append('description', product.description);
        formData.append('image', product.image);

        try {
            await axios.post('http://localhost:5000/api/products', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            onProductAdded(); // Ürün listesini yenile
            onClose(); // Modalı kapat
        } catch (err) {
            console.error('Ürün ekleme hatası:', err);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="close-btn" onClick={onClose}>×</button>
                <h2>Yeni Ürün Ekle</h2>

                <form onSubmit={handleSubmit}>
                    {/* Resim Seçme Alanı */}
                    <div className="form-group">
                        <label>Ürün Görseli</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            required
                        />
                        {product.preview && (
                            <img
                                src={product.preview}
                                alt="Önizleme"
                                className="image-preview"
                            />
                        )}
                    </div>

                    {/* Ürün Bilgileri */}
                    <div className="form-group">
                        <label>Ürün Adı</label>
                        <input
                            type="text"
                            value={product.name}
                            onChange={(e) => setProduct({...product, name: e.target.value})}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Fiyat (₺)</label>
                        <input
                            type="number"
                            value={product.price}
                            onChange={(e) => setProduct({...product, price: e.target.value})}
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Açıklama</label>
                        <textarea
                            value={product.description}
                            onChange={(e) => setProduct({...product, description: e.target.value})}
                            rows="3"
                        />
                    </div>

                    <button type="submit" className="submit-btn">
                        Ürünü Kaydet
                    </button>
                </form>
            </div>
        </div>
    );
}