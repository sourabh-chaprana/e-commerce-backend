import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';

dotenv.config();

const PRODUCTS = [
  {
    name: 'Classic White Oxford Shirt',
    description: 'A timeless Oxford shirt crafted from premium 100% cotton. Features a button-down collar and a relaxed fit perfect for both casual and formal occasions.',
    price: 1299,
    category: 'Men',
    brand: 'Velvet & Thread',
    stock: 45,
    sizes: [{ size:'XS', stock:3 }, { size:'S', stock:8 }, { size:'M', stock:15 }, { size:'L', stock:12 }, { size:'XL', stock:5 }, { size:'XXL', stock:2 }],
    images: ['https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&q=80'],
    ratings: 4.5,
    numReviews: 28,
  },
  {
    name: 'Slim Fit Chino Trousers',
    description: 'Modern slim-fit chinos made from a comfortable cotton-blend. Available in multiple colors for versatile styling.',
    price: 1799,
    category: 'Men',
    brand: 'Velvet & Thread',
    stock: 30,
    sizes: [{ size:'XS', stock:0 }, { size:'S', stock:4 }, { size:'M', stock:10 }, { size:'L', stock:10 }, { size:'XL', stock:6 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80'],
    ratings: 4.3,
    numReviews: 15,
  },
  {
    name: 'Premium Wool Blazer',
    description: 'A sophisticated single-breasted blazer in a classic wool blend. Perfect for business meetings or evening events.',
    price: 4999,
    category: 'Men',
    brand: 'Velvet & Thread',
    stock: 12,
    sizes: [{ size:'S', stock:2 }, { size:'M', stock:4 }, { size:'L', stock:4 }, { size:'XL', stock:2 }],
    images: ['https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80'],
    ratings: 4.7,
    numReviews: 9,
  },
  {
    name: 'Floral Midi Dress',
    description: 'A stunning floral-print midi dress in a lightweight chiffon fabric. Features a wrap silhouette and adjustable tie waist.',
    price: 2199,
    category: 'Women',
    brand: 'Velvet & Thread',
    stock: 25,
    sizes: [{ size:'XS', stock:4 }, { size:'S', stock:7 }, { size:'M', stock:8 }, { size:'L', stock:4 }, { size:'XL', stock:2 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80'],
    ratings: 4.8,
    numReviews: 42,
  },
  {
    name: 'Linen Wide-Leg Pants',
    description: 'Breathable linen wide-leg trousers with an elastic waistband. Effortlessly chic and comfortable for all-day wear.',
    price: 1599,
    category: 'Women',
    brand: 'Velvet & Thread',
    stock: 18,
    sizes: [{ size:'XS', stock:2 }, { size:'S', stock:5 }, { size:'M', stock:6 }, { size:'L', stock:3 }, { size:'XL', stock:2 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=600&q=80'],
    ratings: 4.4,
    numReviews: 19,
  },
  {
    name: 'Embroidered Kurta Set',
    description: 'Elegantly embroidered kurta with matching palazzo pants. A perfect blend of tradition and contemporary style.',
    price: 2799,
    category: 'Women',
    brand: 'Velvet & Thread',
    stock: 20,
    sizes: [{ size:'XS', stock:3 }, { size:'S', stock:5 }, { size:'M', stock:7 }, { size:'L', stock:4 }, { size:'XL', stock:1 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1583391733956-6c78276477e1?w=600&q=80'],
    ratings: 4.6,
    numReviews: 33,
  },
  {
    name: 'Casual Graphic Tee',
    description: 'Fun and colorful graphic t-shirt for kids made from 100% soft organic cotton. Pre-shrunk and machine washable.',
    price: 499,
    category: 'Kids',
    brand: 'Velvet & Thread',
    stock: 60,
    sizes: [{ size:'XS', stock:15 }, { size:'S', stock:18 }, { size:'M', stock:15 }, { size:'L', stock:10 }, { size:'XL', stock:2 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1519278409-1f56fdda7fe5?w=600&q=80'],
    ratings: 4.2,
    numReviews: 24,
  },
  {
    name: 'Denim Dungarees',
    description: 'Adorable denim dungarees for kids with adjustable straps and roomy pockets. Built to handle the most adventurous days.',
    price: 899,
    category: 'Kids',
    brand: 'Velvet & Thread',
    stock: 35,
    sizes: [{ size:'XS', stock:10 }, { size:'S', stock:12 }, { size:'M', stock:8 }, { size:'L', stock:5 }, { size:'XL', stock:0 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=600&q=80'],
    ratings: 4.5,
    numReviews: 17,
  },
  {
    name: 'Leather Crossbody Bag',
    description: 'A sleek genuine leather crossbody bag with adjustable strap and gold-tone hardware. Fits all your daily essentials.',
    price: 3499,
    category: 'Accessories',
    brand: 'Velvet & Thread',
    stock: 10,
    sizes: [],
    images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80'],
    ratings: 4.9,
    numReviews: 52,
  },
  {
    name: 'Silk Scarf',
    description: 'Luxurious 100% silk scarf with a vibrant hand-painted print. Versatile enough to wear as a headscarf, necktie, or bag accessory.',
    price: 1199,
    category: 'Accessories',
    brand: 'Velvet & Thread',
    stock: 22,
    sizes: [],
    images: ['https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&q=80'],
    ratings: 4.6,
    numReviews: 11,
  },
  {
    name: 'Oversized Denim Jacket',
    description: 'A classic oversized denim jacket with a distressed finish. The perfect layering piece for any season.',
    price: 2499,
    category: 'Sale',
    brand: 'Velvet & Thread',
    stock: 8,
    sizes: [{ size:'XS', stock:0 }, { size:'S', stock:2 }, { size:'M', stock:3 }, { size:'L', stock:2 }, { size:'XL', stock:1 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?w=600&q=80'],
    ratings: 4.4,
    numReviews: 36,
  },
  {
    name: 'Knit Cardigan',
    description: 'A cozy knit cardigan in a relaxed fit with ribbed hem and cuffs. Perfect for layering on cooler days.',
    price: 1899,
    category: 'Sale',
    brand: 'Velvet & Thread',
    stock: 14,
    sizes: [{ size:'XS', stock:2 }, { size:'S', stock:3 }, { size:'M', stock:4 }, { size:'L', stock:3 }, { size:'XL', stock:2 }, { size:'XXL', stock:0 }],
    images: ['https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80'],
    ratings: 4.3,
    numReviews: 21,
  },
];

const seed = async () => {
  try {
    await connectDB();
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing users and products');

    // Hash passwords and create users
    const adminPass = await bcrypt.hash('admin1234', 12);
    const userPass = await bcrypt.hash('user1234', 12);

    await User.insertMany([
      { name: 'Admin User', email: 'admin@test.com', password: adminPass, role: 'ADMIN' },
      { name: 'Test User',  email: 'user@test.com',  password: userPass,  role: 'USER'  },
    ]);
    console.log('👤 Seeded 2 users');
    console.log('   → Admin: admin@test.com / admin1234');
    console.log('   → User:  user@test.com  / user1234');

    // Seed products
    await Product.insertMany(PRODUCTS);
    console.log(`📦 Seeded ${PRODUCTS.length} products`);

    console.log('\n🎉 Database seeded successfully!');
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seed();
