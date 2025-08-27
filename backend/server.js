require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== MONGODB BAĞLANTISI ====================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://nicolas:4424.MmMm@katalog.6lhzghf.mongodb.net/magaza-katalogu?retryWrites=true&w=majority';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log('✅ MongoDB bağlantısı başarılı'))
    .catch(err => console.error('❌ MongoDB bağlantı hatası:', err));

// ==================== MONGOOSE MODELLERİ ====================
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    description: {
        type: String,
        default: ''
    },
    link: {
        type: String,
        default: ''
    },
    imagePath: {
        type: String,
        required: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    productCount: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Şifre hashleme middleware
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Şifre karşılaştırma metodu
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

const Product = mongoose.model('Product', productSchema);
const Category = mongoose.model('Category', categorySchema);
const User = mongoose.model('User', userSchema);

// ==================== MULTER KONFİGÜRASYONU ====================
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('📁 Uploads klasörü oluşturuldu:', uploadsDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        cb(null, 'product-' + uniqueSuffix + extension);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Sadece resim dosyaları yüklenebilir!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// ==================== CORS AYARLARI ====================
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.header('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    next();
});

// ==================== MIDDLEWARE ====================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));

// ==================== AUTH MIDDLEWARE ====================
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Erişim tokenı gerekli'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
        req.user = await User.findById(decoded.userId);
        next();
    } catch (error) {
        res.status(403).json({
            success: false,
            error: 'Geçersiz token'
        });
    }
};

// ==================== ROUTES ====================

// 1. HEALTH CHECK
app.get('/api/health', async (req, res) => {
    try {
        const productCount = await Product.countDocuments();
        const categoryCount = await Category.countDocuments();

        res.json({
            success: true,
            status: 'OK',
            message: 'Server çalışıyor',
            timestamp: new Date().toISOString(),
            products_count: productCount,
            categories_count: categoryCount,
            port: PORT,
            database: 'MongoDB'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Database hatası: ' + error.message
        });
    }
});

// 2. AUTH LOGIN
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                error: 'Kullanıcı adı ve şifre gereklidir'
            });
        }

        // Admin kullanıcıyı kontrol et veya oluştur
        let user = await User.findOne({ username });
        if (!user && username === 'mervegenc' && password === 'mervegenc7698') {
            // Admin kullanıcıyı oluştur
            user = new User({
                username: 'mervegenc',
                password: 'mervegenc7698',
                role: 'admin'
            });
            await user.save();
        }

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                error: 'Geçersiz kullanıcı adı veya şifre'
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            message: 'Giriş başarılı',
            data: {
                token: token,
                user: {
                    id: user._id,
                    username: user.username,
                    role: user.role
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Sunucu hatası: ' + error.message
        });
    }
});

// 3. TOKEN DOĞRULAMA
app.get('/api/auth/verify', authenticateToken, (req, res) => {
    res.json({
        success: true,
        valid: true,
        user: {
            id: req.user._id,
            username: req.user.username,
            role: req.user.role
        }
    });
});

// 4. TÜM ÜRÜNLERİ GETİR
app.get('/api/products', async (req, res) => {
    try {
        const categoryId = req.query.category;
        const search = req.query.search;

        let query = {};

        // Kategori filtresi
        if (categoryId && categoryId !== 'all') {
            query.category = categoryId;
        }

        // Arama filtresi
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const products = await Product.find(query).populate('category');

        res.json({
            success: true,
            data: products,
            count: products.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Ürünler getirilemedi: ' + error.message
        });
    }
});

// 5. TÜM KATEGORİLERİ GETİR
app.get('/api/categories', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';

        let query = {};

        // Arama filtresi
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const categories = await Category.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const totalCount = await Category.countDocuments(query);

        res.json({
            success: true,
            data: categories,
            pagination: {
                current: page,
                total: Math.ceil(totalCount / limit),
                count: categories.length,
                totalCount: totalCount,
                hasNext: page * limit < totalCount,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Kategoriler getirilemedi: ' + error.message
        });
    }
});

// 6. YENİ KATEGORİ OLUŞTUR
app.post('/api/categories', authenticateToken, async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || name.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Kategori adı gereklidir'
            });
        }

        const existingCategory = await Category.findOne({
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        });

        if (existingCategory) {
            return res.status(400).json({
                success: false,
                error: 'Bu isimde bir kategori zaten var'
            });
        }

        const newCategory = new Category({
            name: name.trim()
        });

        await newCategory.save();

        res.status(201).json({
            success: true,
            data: newCategory,
            message: 'Kategori başarıyla oluşturuldu'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Kategori oluşturulamadı: ' + error.message
        });
    }
});

// 7. KATEGORİ SİL
app.delete('/api/categories/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const categoryProducts = await Product.countDocuments({ category: id });
        if (categoryProducts > 0) {
            return res.status(400).json({
                success: false,
                error: 'Bu kategoriye ait ürünler var. Önce ürünleri silin.'
            });
        }

        const deletedCategory = await Category.findByIdAndDelete(id);

        if (!deletedCategory) {
            return res.status(404).json({
                success: false,
                error: 'Kategori bulunamadı'
            });
        }

        res.json({
            success: true,
            message: 'Kategori başarıyla silindi',
            deletedId: id
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Kategori silinemedi: ' + error.message
        });
    }
});

// 8. KATEGORİ GÜNCELLE
app.put('/api/categories/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name || name.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Kategori adı gereklidir'
            });
        }

        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({
                success: false,
                error: 'Kategori bulunamadı'
            });
        }

        // Aynı isimde başka kategori var mı kontrol et (kendisi hariç)
        const existingCategory = await Category.findOne({
            _id: { $ne: id },
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        });

        if (existingCategory) {
            return res.status(400).json({
                success: false,
                error: 'Bu isimde bir kategori zaten var'
            });
        }

        category.name = name.trim();
        await category.save();

        res.json({
            success: true,
            data: category,
            message: 'Kategori başarıyla güncellendi'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Kategori güncellenemedi: ' + error.message
        });
    }
});

// 9. ID'YE GÖRE KATEGORİ GETİR
app.get('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({
                success: false,
                error: 'Kategori bulunamadı'
            });
        }

        res.json({
            success: true,
            data: category
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Kategori getirilemedi: ' + error.message
        });
    }
});

// 10. KATEGORİ İSTATİSTİKLERİ
app.get('/api/categories-stats', async (req, res) => {
    try {
        const totalCategories = await Category.countDocuments();
        const totalProducts = await Product.countDocuments();
        const categoriesWithProducts = await Category.countDocuments({ productCount: { $gt: 0 } });
        const emptyCategories = await Category.countDocuments({ productCount: 0 });

        const mostProductsCategory = await Category.findOne()
            .sort({ productCount: -1 })
            .select('name productCount');

        const recentlyAdded = await Category.find()
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            success: true,
            data: {
                totalCategories,
                totalProducts,
                categoriesWithProducts,
                emptyCategories,
                mostProductsCategory: mostProductsCategory || { name: 'Yok', productCount: 0 },
                recentlyAdded
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'İstatistikler getirilemedi: ' + error.message
        });
    }
});

// 11. YENİ ÜRÜN EKLE
app.post('/api/products', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { name, price, description, link, category } = req.body;

        if (!name || !price) {
            return res.status(400).json({
                success: false,
                error: 'Ürün adı ve fiyat gereklidir'
            });
        }

        if (category) {
            const categoryExists = await Category.findById(category);
            if (!categoryExists) {
                return res.status(400).json({
                    success: false,
                    error: 'Geçersiz kategori'
                });
            }
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'Ürün görseli gereklidir'
            });
        }

        const newProduct = new Product({
            name,
            price: parseFloat(price),
            description: description || '',
            link: link || '',
            category: category || null,
            imagePath: '/uploads/' + req.file.filename
        });

        await newProduct.save();

        // Kategori productCount güncelleme
        if (category) {
            const productCount = await Product.countDocuments({ category });
            await Category.findByIdAndUpdate(category, { productCount });
        }

        res.status(201).json({
            success: true,
            data: newProduct,
            message: 'Ürün başarıyla eklendi'
        });

    } catch (error) {
        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    success: false,
                    error: 'Dosya boyutu 5MB\'dan küçük olmalıdır'
                });
            }
        }

        res.status(500).json({
            success: false,
            error: 'Ürün eklenemedi: ' + error.message
        });
    }
});

// 12. KATEGORİYE GÖRE ÜRÜNLERİ GETİR
app.get('/api/categories/:id/products', async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({
                success: false,
                error: 'Kategori bulunamadı'
            });
        }

        const products = await Product.find({ category: id });

        res.json({
            success: true,
            data: {
                category: category,
                products: products,
                count: products.length
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Ürünler getirilemedi: ' + error.message
        });
    }
});

// 13. ÜRÜN SİL
app.delete('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Ürün bulunamadı'
            });
        }

        await Product.findByIdAndDelete(req.params.id);

        // Kategori productCount güncelleme
        if (product.category) {
            const productCount = await Product.countDocuments({ category: product.category });
            await Category.findByIdAndUpdate(product.category, { productCount });
        }

        res.json({
            success: true,
            message: 'Ürün başarıyla silindi',
            deletedId: req.params.id
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Silme hatası: ' + error.message
        });
    }
});

// 14. MONGO DB DURUMU
app.get('/api/mongodb-status', async (req, res) => {
    try {
        const dbStatus = mongoose.connection.readyState;
        const statusMessages = {
            0: 'Disconnected',
            1: 'Connected',
            2: 'Connecting',
            3: 'Disconnecting'
        };

        res.json({
            success: true,
            message: 'MongoDB durumu',
            status: statusMessages[dbStatus] || 'Unknown',
            statusCode: dbStatus,
            database: mongoose.connection.name,
            host: mongoose.connection.host
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Bağlantı hatası: ' + error.message
        });
    }
});

// 15. TEST ENDPOINT
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Backend çalışıyor!',
        time: new Date().toLocaleTimeString('tr-TR'),
        database: 'MongoDB',
        endpoints: [
            'GET    /api/health',
            'POST   /api/auth/login',
            'GET    /api/auth/verify',
            'GET    /api/products',
            'GET    /api/categories',
            'POST   /api/categories',
            'PUT    /api/categories/:id',
            'DELETE /api/categories/:id',
            'GET    /api/categories/:id',
            'GET    /api/categories-stats',
            'POST   /api/products',
            'GET    /api/categories/:id/products',
            'DELETE /api/products/:id',
            'GET    /api/mongodb-status'
        ]
    });
});

// 16. 404 HANDLER
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint bulunamadı',
        requestedUrl: req.originalUrl
    });
});

// 17. ERROR HANDLER
app.use((error, req, res, next) => {
    console.error('Sunucu hatası:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
    });
});

// ==================== SERVER BAŞLATMA ====================
app.listen(PORT, '0.0.0.0', () => {
    console.log('=================================');
    console.log('🚀 SERVER ÇALIŞIYOR');
    console.log(`📍 Port: http://localhost:${PORT}`);
    console.log('📊 Health: http://localhost:5000/api/health');
    console.log('🔐 Login: POST http://localhost:5000/api/auth/login');
    console.log('📦 Products: GET http://localhost:5000/api/products');
    console.log('🗂️  Categories: GET http://localhost:5000/api/categories');
    console.log('🖼️  Image Upload: /uploads/ klasörü aktif');
    console.log('💾 Database: MongoDB');
    console.log('🔗 MongoDB URI: ', MONGODB_URI);
    console.log('=================================');
});

// ==================== GRACEFUL SHUTDOWN ====================
process.on('SIGINT', async () => {
    console.log('\n🛑 Server kapatılıyor...');
    await mongoose.connection.close();
    console.log('✅ MongoDB bağlantısı kapatıldı');
    process.exit(0);
});