const jwt = require('jsonwebtoken');
const { getAdminConfig, tokenOptions } = require('../config/admin-auth');

function authenticateAdmin(req, res, next) {
    const config = getAdminConfig();
    if (!config) {
        return res.status(503).json({ success: false, error: 'Yönetici girişi yapılandırılmamış' });
    }

    const authorization = req.get('Authorization') || '';
    const match = /^Bearer (\S+)$/i.exec(authorization);
    if (!match) {
        return res.status(401).json({ success: false, error: 'Erişim tokenı gerekli' });
    }

    try {
        const decoded = jwt.verify(match[1], config.secret, { ...tokenOptions, algorithms: ['HS256'] });
        if (decoded.role !== 'admin' || decoded.username !== config.username) {
            return res.status(403).json({ success: false, error: 'Yetersiz yetki' });
        }
        req.user = { id: 'catalog-admin', username: decoded.username, role: decoded.role };
    } catch {
        return res.status(401).json({ success: false, error: 'Geçersiz veya süresi dolmuş token' });
    }
    next();
}

module.exports = authenticateAdmin;
