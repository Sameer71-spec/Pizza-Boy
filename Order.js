const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
    menuItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuItem',
        required: true
    },
    name: String,
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    size: {
        type: String,
        enum: ['small', 'medium', 'large', 'regular'],
        default: 'medium'
    },
    crust: {
        type: String,
        enum: ['thin', 'classic', 'deep-pan', 'stuffed'],
        default: 'classic'
    },
    sauce: {
        type: String,
        default: 'tomato'
    },
    extras: [{
        name: String,
        price: Number
    }],
    specialInstructions: String,
    unitPrice: Number,
    totalPrice: Number
});

const OrderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    customerName: {
        type: String,
        required: [true, 'Customer name is required']
    },
    customerEmail: {
        type: String,
        required: [true, 'Email is required']
    },
    customerPhone: {
        type: String,
        required: [true, 'Phone number is required']
    },
    items: [OrderItemSchema],
    deliveryAddress: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: String,
        zipCode: String,
        instructions: String
    },
    orderType: {
        type: String,
        enum: ['delivery', 'pickup', 'dine-in'],
        default: 'delivery'
    },
    status: {
        type: String,
        enum: [
            'pending',
            'confirmed',
            'preparing',
            'ready',
            'out-for-delivery',
            'delivered',
            'picked-up',
            'cancelled'
        ],
        default: 'pending'
    },
    statusHistory: [{
        status: String,
        timestamp: { type: Date, default: Date.now },
        note: String
    }],
    subtotal: {
        type: Number,
        required: true
    },
    tax: {
        type: Number,
        default: 0
    },
    deliveryFee: {
        type: Number,
        default: 0
    },
    discount: {
        type: Number,
        default: 0
    },
    total: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'card', 'online'],
        default: 'cash'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    estimatedDeliveryTime: {
        type: Date
    },
    actualDeliveryTime: {
        type: Date
    },
    notes: String,
    chatSession: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ChatLog'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Generate order number before saving
OrderSchema.pre('save', async function (next) {
    if (!this.orderNumber) {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        this.orderNumber = `PP${dateStr}${random}`;
    }

    // Add status to history if changed
    if (this.isModified('status')) {
        this.statusHistory.push({
            status: this.status,
            timestamp: new Date()
        });
    }

    this.updatedAt = Date.now();
    next();
});

// Virtual for order age
OrderSchema.virtual('orderAge').get(function () {
    return Math.floor((Date.now() - this.createdAt) / 60000); // in minutes
});

OrderSchema.set('toJSON', { virtuals: true });
OrderSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Order', OrderSchema);
