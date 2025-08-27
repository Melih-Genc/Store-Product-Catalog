const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Sabit admin bilgileri (TEST İÇİN - Production'da database kullanın)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// LOGIN ENDPOINT (TAM ÇALIŞIR)
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        console.log('Giriş denemesi:', { username, password }); // Debug için

        // Validasyon
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                error: 'Kullanıcı adı ve şifre gereklidir'
            });
        }

        // Admin kontrolü (case-sensitive)
        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            // JWT Token oluştur
            const token = jwt.sign(
                {
                    username: username,
                    role: 'admin',
                    timestamp: Date.now()
                },
                process.env.JWT_SECRET || 'fallback_secret_key_12345',
                { expiresIn: '24h' }
            );

            console.log('Giriş başarılı, token oluşturuldu'); // Debug

            return res.json({
                success: true,
                message: 'Giriş başarılı',
                data: {
                    token: token,
                    user: {
                        username: username,
                        role: 'admin'
                    }
                }
            });
        } else {
            console.log('Giriş başarısız: Geçersiz kimlik bilgileri'); // Debug
            return res.status(401).json({
                success: false,
                error: 'Geçersiz kullanıcı adı veya şifre'
            });
        }

    } catch (error) {
        console.error('Login hatası:', error);
        res.status(500).json({
            success: false,
            error: 'Sunucu hatası'
        });
    }
});

// TOKEN DOĞRULAMA ENDPOINT
router.post('/verify', async (req, res) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'Token gereklidir'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key_12345');

        res.json({
            success: true,
            data: {
                valid: true,
                user: decoded
            }
        });

    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Geçersiz token'
        });
    }
});

module.exports = router;