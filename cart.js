const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @route   GET /api/cart
router.get('/', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('cart.item');
        res.json({ success: true, data: user.cart });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/cart
router.post('/', protect, async (req, res) => {
    try {
        const { itemId, quantity, size, crust, extras, price } = req.body;
        const user = await User.findById(req.user._id);

        user.cart.push({ item: itemId, quantity, size, crust, extras, price });
        await user.save();

        res.json({ success: true, message: 'Item added to cart', data: user.cart });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/cart/:index
router.put('/:index', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const index = parseInt(req.params.index);

        if (index >= 0 && index < user.cart.length) {
            Object.assign(user.cart[index], req.body);
            await user.save();
            res.json({ success: true, data: user.cart });
        } else {
            res.status(404).json({ success: false, message: 'Cart item not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/cart/:index
router.delete('/:index', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.cart.splice(parseInt(req.params.index), 1);
        await user.save();
        res.json({ success: true, message: 'Item removed', data: user.cart });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/cart
router.delete('/', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.cart = [];
        await user.save();
        res.json({ success: true, message: 'Cart cleared' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
