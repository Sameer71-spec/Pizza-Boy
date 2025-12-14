const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   POST /api/orders
router.post('/', async (req, res) => {
    try {
        const { customerName, customerEmail, customerPhone, items, deliveryAddress, orderType, paymentMethod, subtotal, tax, deliveryFee, discount, total, notes } = req.body;

        const order = await Order.create({
            user: req.user?._id,
            customerName, customerEmail, customerPhone,
            items, deliveryAddress, orderType, paymentMethod,
            subtotal, tax, deliveryFee, discount, total, notes,
            estimatedDeliveryTime: new Date(Date.now() + 45 * 60000)
        });

        // Clear user cart if logged in
        if (req.user) {
            await User.findByIdAndUpdate(req.user._id, { cart: [] });
        }

        res.status(201).json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/orders
router.get('/', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
        res.json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/orders/track/:orderNumber
router.get('/track/:orderNumber', async (req, res) => {
    try {
        const order = await Order.findOne({ orderNumber: req.params.orderNumber });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/orders/:id
router.get('/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
