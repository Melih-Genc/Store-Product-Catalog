const express = require('express');
const jwt = require('jsonwebtoken');
const authenticateAdmin = require('../middleware/auth');
const { getAdminConfig, matchesCredentials, tokenOptions } = require('../config/admin-auth');

const router = express.Router();

router.post('/login', (req, res) => {
    const config = getAdminConfig();
    if (!config) {
        return res.status(503).json({ success: false, error: 'Yönetici girişi yapılandırılmamış' });
    }

    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
        return res.status(400).json({ success: false, error: 'Kullanıcı adı ve şifre gereklidir' });
    }

    if (!matchesCredentials(config, username, password)) {
        return res.status(401).json({ success: false, error: 'Geçersiz kullanıcı adı veya şifre' });
    }

    const user = { id: 'catalog-admin', username: config.username, role: 'admin' };
    const token = jwt.sign({ username: user.username, role: user.role }, config.secret, {
        ...tokenOptions,
        algorithm: 'HS256',
        expiresIn: '24h',
    });
    res.json({ success: true, message: 'Giriş başarılı', data: { token, user } });
});

function verify(req, res) {
    res.json({ success: true, data: { valid: true, user: req.user } });
}

router.get('/verify', authenticateAdmin, (req, res) => {
    res.json({ success: true, valid: true, user: req.user });
});
router.post('/verify', authenticateAdmin, verify);

module.exports = router;
