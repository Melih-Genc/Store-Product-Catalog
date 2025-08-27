import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminLogin.css';

const AdminLogin = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    // Ana sayfaya geri dönüş fonksiyonu
    const handleGoBack = () => {
        navigate('/');

    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setError('');
    };

    // BAĞLANTI TEST FONKSİYONU
    const testConnection = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/health');
            console.log('✅ Backend bağlantısı başarılı:', response.data);
            alert('✅ BACKEND BAĞLANTISI BAŞARILI!\n\nSunucu: http://localhost:5000\nDurum: ' + response.data.message);
        } catch (error) {
            console.error('❌ Backend bağlantı hatası:', error);
            alert('❌ BACKEND BAĞLANTI HATASI!\n\nSunucu: http://localhost:5000\nHata: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            console.log('Giriş denemesi gönderiliyor...', formData);

            const response = await axios.post(
                'http://localhost:5000/api/auth/login',
                formData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    timeout: 5000
                }
            );

            console.log('Sunucu yanıtı:', response.data);

            if (response.data.success) {
                localStorage.setItem('adminToken', response.data.data.token);
                localStorage.setItem('adminUser', JSON.stringify(response.data.data.user));
                navigate('/admin/dashboard');
            } else {
                throw new Error(response.data.error || 'Giriş başarısız');
            }

        } catch (error) {
            console.error('Giriş hatası:', error);

            let errorMessage = 'Giriş başarısız';

            if (error.response) {
                errorMessage = error.response.data.error || 'Sunucu hatası';
            } else if (error.request) {
                errorMessage = 'Sunucuya bağlanılamadı. Backend çalışıyor mu?';
            } else {
                errorMessage = error.message;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-container">
            {/* Çiçek Parçacık Efekti */}
            <div className="flower-particles">
                {[...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        className="flower-particle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 15}s`,
                            fontSize: `${Math.random() * 15 + 15}px`
                        }}
                    >
                    </div>
                ))}
            </div>

            <div className="login-card">
                {/* GERİ BUTONU - Üst köşeye */}
                <button
                    onClick={handleGoBack}
                    className="back-button"
                    type="button"
                    disabled={loading}
                    style={{
                        position: 'absolute',
                        top: '15px',
                        left: '15px',
                        background: 'rgba(255, 255, 255, 0.9)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '40px',
                        height: '40px',
                        fontSize: '18px',
                        cursor: 'pointer',
                        boxShadow: '0 4px 15px rgba(206, 102, 210, 0.3)',
                        color: '#8e24aa'

                    }}
                >
                    ←
                </button>

                <div className="login-header">
                    <h1>Yönetici Girişi</h1>
                    <p>Sisteme erişim için lütfen giriş yapın</p>
                </div>

                {error && (
                    <div className="login-error">
                        <strong>Hata:</strong> {error}
                    </div>
                )}

                {/* BAĞLANTI TEST BUTONU */}
                <div className="test-connection-container" style={{marginBottom: '20px'}}>
                    <button
                        type="button"
                        onClick={testConnection}
                        className="test-connection-btn"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: 'linear-gradient(135deg, #ba68c8 0%, #9575cd 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        🔗 Bağlantıyı Test Et
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="login-form-group">
                        <label htmlFor="username">Kullanıcı Adı</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleInputChange}
                            disabled={loading}
                        />
                        <div className="input-focus-border"></div>
                    </div>

                    <div className="login-form-group">
                        <label htmlFor="password">Şifre</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            disabled={loading}
                        />
                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? "🙈" : "👁️"}
                        </button>
                        <div className="input-focus-border"></div>
                    </div>

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="loading-spinner"></span>
                                Giriş Yapılıyor...
                            </>
                        ) : (
                            "Giriş Yap 🌸"
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;