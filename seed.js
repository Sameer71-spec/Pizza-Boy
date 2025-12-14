const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');
const User = require('../models/User');

dotenv.config();

const categories = [
    { name: 'Royale Flavors', icon: '👑', displayOrder: 1 },
    { name: 'Specialty Pizzas', icon: '⭐', displayOrder: 2 },
    { name: 'King Crust', icon: '🍕', displayOrder: 3 },
    { name: 'Appetizers', icon: '🍟', displayOrder: 4 },
    { name: 'Chicken Wings', icon: '🍗', displayOrder: 5 },
    { name: 'Calzones', icon: '🥟', displayOrder: 6 },
    { name: 'Pastas', icon: '🍝', displayOrder: 7 },
    { name: 'Kids Meals', icon: '🧒', displayOrder: 8 },
    { name: 'Desserts', icon: '🍰', displayOrder: 9 },
    { name: 'Beverages', icon: '🥤', displayOrder: 10 }
];

const menuItems = [
    // Royale Flavors
    { name: 'Mama Mia Classic', category: 'Royale Flavors', description: 'Smoked Chicken, Beef Pepperoni, Onions, Green Peppers, Mushrooms, Olives, marinara & mozzarella', prices: { small: 799, medium: 1199, large: 1599 }, isBestSeller: true },
    { name: 'Wicked Blend', category: 'Royale Flavors', description: 'Chicken Tikka, Chicken Fajita, Smoked Chicken, Onions, Mushrooms, Green Peppers, Olives, marinara & mozzarella', prices: { small: 849, medium: 1249, large: 1699 }, isBestSeller: true },
    { name: 'Gypsy Euro', category: 'Royale Flavors', description: 'Chicken sausage, smoked chicken, olives, green pepper, mushroom, tomatoes, marinara & mozzarella', prices: { small: 799, medium: 1199, large: 1599 } },
    { name: 'Godspell Beef Load', category: 'Royale Flavors', description: 'Beef pepperoni, beef sausages, mushrooms, green peppers, onions, black olives, marinara & mozzarella', prices: { small: 899, medium: 1349, large: 1799 } },
    { name: 'Arabic Ranch Pizza', category: 'Royale Flavors', description: 'Chicken Mughlai, Chicken Arabic Kebap, Chicken Seekh Kebap, veggies, mozzarella & Arabic Ranch sauce', prices: { small: 899, medium: 1349, large: 1799 } },
    { name: 'Habanero Kick Pizza', category: 'Royale Flavors', description: 'Buffalo Chicken, Capsicum, Onions, Tomatoes, Cilantro, Habanero Sauce, Marinara, Mozzarella', prices: { small: 849, medium: 1249, large: 1699 }, isSpicy: true },
    { name: 'Jamaican BBQ', category: 'Royale Flavors', description: 'Buffalo Chicken, Green Tikka, Sweet Corns, Green Onions, Jalapenos, BBQ Ranch Sauce & Mozzarella', prices: { small: 849, medium: 1249, large: 1699 } },
    { name: 'All Cheese Pizza', category: 'Royale Flavors', description: 'Marinara sauce + extra mozzarella cheese', prices: { small: 649, medium: 999, large: 1399 }, isVegetarian: true },
    { name: 'All Veggie Pizza', category: 'Royale Flavors', description: 'Capsicum, Onion, Sweet Corn, Mushrooms, Tomatoes, Olives, marinara & mozzarella', prices: { small: 699, medium: 1049, large: 1449 }, isVegetarian: true },

    // Specialty Pizzas
    { name: 'Chicago Bold Fold', category: 'Specialty Pizzas', description: 'Beef Pepperoni, marinara & mozzarella', prices: { small: 749, medium: 1149, large: 1549 } },
    { name: 'Phantom Pizza', category: 'Specialty Pizzas', description: 'Chicken Tikka, Chicken Sausage, Chicken Seekh, Onions, Capsicum, Jalapeno, Olives, marinara & mozzarella', prices: { small: 849, medium: 1249, large: 1699 }, isBestSeller: true },
    { name: 'Dancing Fajita', category: 'Specialty Pizzas', description: 'Chicken Fajita, Capsicum, Onions, Jalapeno, marinara & mozzarella', prices: { small: 749, medium: 1149, large: 1549 } },
    { name: 'Tarzan Tikka', category: 'Specialty Pizzas', description: 'Chicken Tikka, Onion, marinara & mozzarella', prices: { small: 699, medium: 1049, large: 1449 } },
    { name: 'Mughlai Beast', category: 'Specialty Pizzas', description: 'Chicken Mughlai, Onion, mozzarella', prices: { small: 749, medium: 1149, large: 1549 } },

    // King Crust
    { name: 'King Crust Chicken', category: 'King Crust', description: 'Stuffed crust with kabab, extra cheese, extra chicken mughlai, smoked chicken strips, vegetables, olives', prices: { large: 2199 } },
    { name: 'King Crust Beef', category: 'King Crust', description: 'Stuffed crust with kabab, ground beef, beef pepperoni, extra cheese, vegetables, olives', prices: { large: 2399 } },

    // Appetizers
    { name: 'Garlic Bread', category: 'Appetizers', description: 'Baked bread with garlic sauce', prices: { regular: 299 } },
    { name: 'Mozzarella Bread', category: 'Appetizers', description: 'Bread coated in garlic butter topped with cheese and baked', prices: { regular: 399 } },
    { name: 'Potato Wedges', category: 'Appetizers', description: 'Thick potato wedges baked to perfection', prices: { regular: 349 } },
    { name: 'Chicken Mega Bites', category: 'Appetizers', description: 'Crispy chicken breast bites with golden crumb coating', prices: { regular: 499 } },
    { name: 'Pizza Roll', category: 'Appetizers', description: 'Chicken Mughlai, garlic ranch, mozzarella, onions, capsicum, tomatoes, jalapenos rolled pizza-style', prices: { regular: 549 } },

    // Chicken Wings
    { name: 'Plain Wings', category: 'Chicken Wings', description: 'Crispy & spicy wings', prices: { regular: 549 } },
    { name: 'Garlic Mayo Wings', category: 'Chicken Wings', description: 'Wings coated in creamy garlic-mayo dressing', prices: { regular: 599 } },
    { name: 'BBQ Ranch Wings', category: 'Chicken Wings', description: 'Wings topped with sweet smoky BBQ-ranch sauce', prices: { regular: 599 } },
    { name: 'Jalapeno Ranch Wings', category: 'Chicken Wings', description: 'Wings with spicy jalapeno ranch dressing', prices: { regular: 599 }, isSpicy: true },
    { name: 'Habanero Wings', category: 'Chicken Wings', description: 'Wings with spicy red habanero ranch dressing', prices: { regular: 599 }, isSpicy: true },

    // Calzones
    { name: 'Kebab Zone Calzone', category: 'Calzones', description: 'Chapli Kebab, Chicken Seekh Kebab, Chicken Mughlai, Tomatoes, Capsicum, Arabic Ranch Sauce', prices: { regular: 699 } },
    { name: 'Chicken Zone Calzone', category: 'Calzones', description: 'Chicken Tikka, Chicken Seekh Kebab, Chicken Sausages, Jalapenos, Garlic Ranch Sauce, Capsicum', prices: { regular: 699 } },

    // Pastas
    { name: 'BBQ Ranch Pasta', category: 'Pastas', description: 'Chicken Tikka, olives, BBQ-Ranch sauce & mozzarella', prices: { regular: 549 } },
    { name: 'Spicy Garlic Ranch Pasta', category: 'Pastas', description: 'Chicken Fajita, jalapenos, garlic ranch sauce & mozzarella', prices: { regular: 549 }, isSpicy: true },
    { name: 'Smokey Joes Pasta', category: 'Pastas', description: 'Chicken sausage, mushrooms, classic sauce & mozzarella', prices: { regular: 549 } },

    // Kids Meals
    { name: 'Kiddy Meal', category: 'Kids Meals', description: 'Small/8-inch star pizza + slice juice + kids puzzle', prices: { regular: 599 } },
    { name: 'Kids Chick N Fries', category: 'Kids Meals', description: 'Megabites + crinkle fries + slice juice + puzzle', prices: { regular: 549 } },

    // Desserts
    { name: 'Chocolate Lava Cake', category: 'Desserts', description: 'Decadent cake with molten chocolate center', prices: { regular: 399 } },

    // Beverages
    { name: 'Soft Drink 350ml', category: 'Beverages', description: 'Pepsi, 7Up, Mirinda, Mountain Dew', prices: { regular: 99 } },
    { name: 'Soft Drink 1.5L', category: 'Beverages', description: 'Pepsi, 7Up, Mirinda, Mountain Dew', prices: { regular: 199 } },
    { name: 'Mineral Water', category: 'Beverages', description: '500ml bottle', prices: { regular: 79 } }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/paulos_pizza');
        console.log('Connected to MongoDB');

        // Clear existing data
        await Category.deleteMany({});
        await MenuItem.deleteMany({});
        console.log('Cleared existing data');

        // Create categories
        const createdCategories = {};
        for (const cat of categories) {
            const created = await Category.create(cat);
            createdCategories[cat.name] = created._id;
        }
        console.log('Categories created');

        // Create menu items
        for (const item of menuItems) {
            await MenuItem.create({
                ...item,
                category: createdCategories[item.category]
            });
        }
        console.log('Menu items created');

        // Create admin user
        const adminExists = await User.findOne({ email: 'admin@paulospizza.com' });
        if (!adminExists) {
            await User.create({
                name: 'Admin',
                email: 'admin@paulospizza.com',
                password: 'admin123',
                role: 'admin'
            });
            console.log('Admin user created (admin@paulospizza.com / admin123)');
        }

        console.log('✅ Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
}

seedDatabase();
