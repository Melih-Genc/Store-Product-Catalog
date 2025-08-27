// frontend/src/pages/AdminAddProduct.js
import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function AdminAddProduct() {
    const [product, setProduct] = useState({
        name: '',
        price: '',
        description: '',
        image: null
    });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', product.name);
        formData.append('price', product.price);
        formData.append('image', product.image);

        try {
            await axios.post('http://localhost:5000/api/products', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate('/admin/dashboard');
        } catch (err) {
            console.error('Ürün ekleme hatası:', err);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                value={product.name}
                onChange={(e) => setProduct({...product, name: e.target.value})}
                placeholder="Ürün Adı"
                required
            />
            <input
                type="number"
                value={product.price}
                onChange={(e) => setProduct({...product, price: e.target.value})}
                placeholder="Fiyat"
                required
            />
            <input
                type="file"
                onChange={(e) => setProduct({...product, image: e.target.files[0]})}
                required
            />
            <button type="submit">Ürün Ekle</button>
        </form>
    );
}