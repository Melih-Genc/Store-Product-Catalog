// frontend/src/App.js
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import HomePage from "./pages/HomePage";
import CustomerPage from './pages/CustomerPage';
import CategoryManager from './components/CategoryManager'; // Yeni ekledik

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/categories" element={<CategoryManager />} /> {/* Yeni route */}
                <Route path="/customer" element={<CustomerPage />} />
            </Routes>
        </Router>
    );
}

export default App;