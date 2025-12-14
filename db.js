const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/paulos_pizza');

        console.log(`
    📦 MongoDB Connected
    ====================
    Host: ${conn.connection.host}
    Database: ${conn.connection.name}
    `);
    } catch (error) {
        console.error(`❌ Database Connection Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
