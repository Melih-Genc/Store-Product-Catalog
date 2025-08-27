const jwt = require('jsonwebtoken');

const authenticateAdmin = (req, res, next) => {
    try {
        const token = req.header('Authorization');

        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'Erişim reddedildi. Token gereklidir.'
            });
        }

        // "Bearer " prefix kontrolü
        const tokenValue = token.startsWith('Bearer ') ? token.slice(7) : token;

        if (!tokenValue) {
            return res.status(401).json({
                success: false,
                error: 'Geçersiz token formatı'
            });
        }

        // Token doğrulama
        const decoded = jwt.verify(
            tokenValue,
            process.env.JWT_SECRET || 'fallback_secret_key_12345'
        );

        // Admin rol kontrolü
        if (decoded.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Yetersiz yetki'
            });
        }

        req.user = decoded;
        next();

    } catch (error) {
        console.error('Auth middleware error:', error);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                error: 'Token süresi dolmuş'
            });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                error: 'Geçersiz token'
            });
        }

        res.status(500).json({
            success: false,
            error: 'Kimlik doğrulama hatası'
        });
    }
};

module.exports = authenticateAdmin;