const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ['user', 'paulo', 'pablo', 'system'],
        required: true
    },
    content: {
        type: String,
        required: true
    },
    language: {
        type: String,
        enum: ['urdu', 'english', 'mixed'],
        default: 'english'
    },
    intent: {
        type: String,
        enum: [
            'greeting',
            'menu_inquiry',
            'order_intent',
            'add_to_cart',
            'remove_from_cart',
            'view_cart',
            'checkout',
            'track_order',
            'complaint',
            'thanks',
            'goodbye',
            'unknown'
        ]
    },
    entities: mongoose.Schema.Types.Mixed,
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const ChatLogSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    persona: {
        type: String,
        enum: ['paulo', 'pablo'],
        default: 'pablo'
    },
    messages: [MessageSchema],
    cartItems: [{
        item: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
        name: String,
        quantity: Number,
        size: String,
        price: Number
    }],
    orderPlaced: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'abandoned'],
        default: 'active'
    },
    startedAt: {
        type: Date,
        default: Date.now
    },
    lastActivity: {
        type: Date,
        default: Date.now
    },
    endedAt: Date
});

// Update last activity on new message
ChatLogSchema.pre('save', function (next) {
    this.lastActivity = Date.now();
    next();
});

module.exports = mongoose.model('ChatLog', ChatLogSchema);
