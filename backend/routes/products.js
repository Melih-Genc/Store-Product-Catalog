const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const authenticateAdmin = require('../middleware/auth');
const fs = require('fs-extra');
const path = require('path');
const mongoose = require('mongoose');
const { logActivity } = require('../utils/activityLogger');

// Ürün Silme Endpoint'i (Production Ready)
router.delete('/:id', authenticateAdmin, async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // 1. ID Validasyonu
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            await session.abortTransaction();
            return res.status(400).json({
                success: false,
                error: 'Invalid product ID format'
            });
        }

        // 2. Ürünü Bul
        const product = await Product.findById(req.params.id).session(session);
        if (!product) {
            await session.abortTransaction();
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // 3. Resmi Sil
        if (product.imagePath) {
            const fullPath = path.resolve(__dirname, '../', product.imagePath);
            if (await fs.pathExists(fullPath)) {
                await fs.unlink(fullPath);
            }
        }

        // 4. Veritabanından Sil
        await Product.deleteOne({ _id: req.params.id }).session(session);

        // 5. Aktivite Logu
        await logActivity(
            req.user.username,
            'DELETE_PRODUCT',
            `Deleted product: ${product.name} (ID: ${req.params.id})`
        );

        await session.commitTransaction();

        res.json({
            success: true,
            message: 'Product deleted successfully',
            data: {
                deletedId: req.params.id,
                productName: product.name
            }
        });

    } catch (err) {
        await session.abortTransaction();
        console.error('[DELETE ERROR]', err);

        res.status(500).json({
            success: false,
            error: 'Failed to delete product',
            systemError: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    } finally {
        session.endSession();
    }
});