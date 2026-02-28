import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Role from '../models/Role';
import User from '../models/User';
import Product from '../models/Product';
import { ROLE_PERMISSIONS } from '../config/permissions';

dotenv.config();

const seedDatabase = async (): Promise<void> => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce_admin';
        await mongoose.connect(mongoURI);
        console.log(' Connected to MongoDB for seeding');

        // Clear existing data
        await Role.deleteMany({});
        await User.deleteMany({});
        await Product.deleteMany({});
        console.log(' Cleared existing data');
        const adminRole = await Role.create({
            name: 'admin',
            description: 'Full access to all features including product management (CRUD)',
            permissions: ROLE_PERMISSIONS.admin,
        });

        const salesRole = await Role.create({
            name: 'sales',
            description: 'Can view products and update only name and price',
            permissions: ROLE_PERMISSIONS.sales,
        });

        console.log('Roles seeded');
        await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'admin123',
            role: adminRole._id,
        });

        await User.create({
            name: 'Sales User',
            email: 'sales@example.com',
            password: 'sales123',
            role: salesRole._id,
        });

        console.log(' Users seeded');
        const products = [
            {
                name: 'MacBook Pro 16"',
                description: 'Apple MacBook Pro with M3 Max chip, 36GB RAM, 1TB SSD. The most powerful MacBook ever for professional workflows.',
                price: 2499.99,
                sku: 'MBP-16-M3MAX',
                inventory_quantity: 45,
                status: 'active',
            },
            {
                name: 'iPhone 15 Pro Max',
                description: 'Apple iPhone 15 Pro Max with A17 Pro chip, titanium design, and 48MP camera system.',
                price: 1199.99,
                sku: 'IPH-15-PROMAX',
                inventory_quantity: 200,
                status: 'active',
            },
            {
                name: 'Sony WH-1000XM5',
                description: 'Industry-leading noise canceling headphones with exceptional sound quality and 30-hour battery life.',
                price: 349.99,
                sku: 'SONY-WH1000XM5',
                inventory_quantity: 120,
                status: 'active',
            },
            {
                name: 'Samsung Galaxy S24 Ultra',
                description: 'Samsung flagship phone with S Pen, 200MP camera, and Galaxy AI features.',
                price: 1299.99,
                sku: 'SAMSUNG-S24U',
                inventory_quantity: 85,
                status: 'active',
            },
            {
                name: 'Dell XPS 15',
                description: 'Premium ultrabook with Intel Core i9, OLED display, and outstanding build quality.',
                price: 1899.99,
                sku: 'DELL-XPS15-I9',
                inventory_quantity: 30,
                status: 'active',
            },
            {
                name: 'AirPods Pro 2nd Gen',
                description: 'Apple AirPods Pro with active noise cancellation, adaptive transparency, and USB-C charging.',
                price: 249.99,
                sku: 'AIRPODS-PRO2',
                inventory_quantity: 300,
                status: 'active',
            },
            {
                name: 'iPad Air M2',
                description: 'Lightweight and powerful iPad with M2 chip, 10.9-inch Liquid Retina display.',
                price: 599.99,
                sku: 'IPAD-AIR-M2',
                inventory_quantity: 150,
                status: 'active',
            },
            {
                name: 'Logitech MX Master 3S',
                description: 'Advanced wireless mouse with ultra-fast scrolling, ergonomic design, and quiet clicks.',
                price: 99.99,
                sku: 'LOG-MXM3S',
                inventory_quantity: 250,
                status: 'active',
            },
            {
                name: 'Nintendo Switch OLED (Discontinued)',
                description: 'Nintendo Switch with vibrant 7-inch OLED screen. This model has been discontinued.',
                price: 349.99,
                sku: 'NSWITCH-OLED',
                inventory_quantity: 0,
                status: 'inactive',
            },
            {
                name: 'Mechanical Keyboard Pro',
                description: 'Hot-swappable mechanical keyboard with RGB backlighting, cherry MX switches, and aluminum frame.',
                price: 179.99,
                sku: 'KB-MECH-PRO',
                inventory_quantity: 75,
                status: 'active',
            },
        ];

        await Product.insertMany(products);
        console.log(`${products.length} Products seeded`);
        console.log('  Roles:    2 (admin, sales)');
        console.log('  Users:    2');
        console.log(`  Products: ${products.length}`);
        console.log('  Test Credentials:');
        console.log('  │ Admin:                               │');
        console.log('  │   Email:    admin@example.com        │');
        console.log('  │   Password: admin123                 │');
        console.log('  │ Sales:                               │');
        console.log('  │   Email:    sales@example.com        │');
        console.log('  │   Password: sales123                 │');

        await mongoose.disconnect();
        console.log(' Database connection closed');
        process.exit(0);
    } catch (error) {
        console.error(' Seed error:', error);
        process.exit(1);
    }
};

seedDatabase();
