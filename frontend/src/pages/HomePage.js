import { useNavigate } from 'react-router-dom';
import './HomePage.css';

export default function HomePage() {
    const navigate = useNavigate();

    return (
        <div className="home-container">
            {/* Çiçek Dekorasyonları */}
            <div className="flower-decoration top-left">🌸</div>
            <div className="flower-decoration top-right">🌺</div>
            <div className="flower-decoration bottom-left">🌷</div>
            <div className="flower-decoration bottom-right">🌹</div>

            <div className="home-content">
                <div className="home-header">
                    <h1>Mergesia Kataloğuna Hoşgeldiniz</h1>
                    <p className="home-subtitle">Lütfen aşağıdan bir seçenek belirleyin</p>
                </div>

                <div className="button-group">
                    <button
                        onClick={() => navigate('/customer')}
                        className="btn customer-btn"
                    >
                        🌼 Müşteri Girişi
                    </button>
                    <button
                        onClick={() => navigate('/admin/login')}
                        className="btn admin-btn"
                    >
                        🌻 Admin Girişi
                    </button>
                </div>

                <footer className="home-footer">
                    <p>© 2025 Mağaza Kataloğu - Tüm hakları saklıdır</p>
                </footer>
            </div>
        </div>
    );
}