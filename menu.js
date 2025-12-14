const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const Category = require('../models/Category');

// @route   GET /api/menu
router.get('/', async (req, res) => {
    try {
        const { category, search, vegetarian, spicy } = req.query;
        let query = { isActive: true };

        if (category) query.category = category;
        if (vegetarian === 'true') query.isVegetarian = true;
        if (spicy === 'true') query.isSpicy = true;
        if (search) query.name = { $regex: search, $options: 'i' };

        const items = await MenuItem.find(query).populate('category', 'name slug icon').sort('displayOrder');
        res.json({ success: true, count: items.length, data: items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/menu/featured
router.get('/featured', async (req, res) => {
    try {
        const items = await MenuItem.find({ isActive: true, isBestSeller: true })
            .populate('category', 'name slug icon').limit(6);
        res.json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/menu/:id
router.get('/:id', async (req, res) => {
    try {
        const item = await MenuItem.findById(req.params.id).populate('category');
        if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
        res.json({ success: true, data: item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
