const mongoose = require('mongoose');

const MenuItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    nameUrdu: {
        type: String,
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    descriptionUrdu: {
        type: String
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category is required']
    },
    prices: {
        small: { type: Number },
        medium: { type: Number },
        large: { type: Number },
        regular: { type: Number } // For non-pizza items
    },
    image: {
        type: String,
        default: 'default-pizza.jpg'
    },
    ingredients: [{
        type: String
    }],
    isVegetarian: {
        type: Boolean,
        default: false
    },
    isSpicy: {
        type: Boolean,
        default: false
    },
    isBestSeller: {
        type: Boolean,
        default: false
    },
    isNewItem: {
        type: Boolean,
        default: false
    },
    isCustomizable: {
        type: Boolean,
        default: false
    },
    availableCrusts: [{
        type: String,
        enum: ['thin', 'classic', 'deep-pan', 'stuffed']
    }],
    availableSauces: [{
        type: String,
        enum: ['tomato', 'bbq', 'creamy', 'pesto']
    }],
    availableToppings: [{
        name: String,
        price: Number
    }],
    rating: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    preparationTime: {
        type: Number, // in minutes
        default: 20
    },
    calories: {
        type: Number
    },
    isActive: {
        type: Boolean,
        default: true
    },
    displayOrder: {
        type: Number,
        default: 0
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

// Create slug from name before saving
MenuItemSchema.pre('save', function (next) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    this.updatedAt = Date.now();
    next();
});

// Virtual for formatted price display
MenuItemSchema.virtual('priceDisplay').get(function () {
    if (this.prices.regular) {
        return `Rs. ${this.prices.regular}`;
    }
    return `Rs. ${this.prices.small} - ${this.prices.large}`;
});

// Ensure virtual fields are included in JSON
MenuItemSchema.set('toJSON', { virtuals: true });
MenuItemSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('MenuItem', MenuItemSchema);
