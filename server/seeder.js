const User = require('./models/User');
const connectDB = require('./config/db');
const dotenv = require('dotenv');

dotenv.config();

const seed = async () => {
    try {
        await connectDB();
        
        await User.deleteMany();

        const admin = await User.create({
            name: 'Store Owner',
            email: 'admin@gmail.com',
            password: 'admin123',
        });

        console.log('--- SYSTEM INITIALIZED ---');
        console.log('Single Login Credentials:');
        console.log('Email: admin@gmail.com');
        console.log('Password: admin123');
        
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seed();
