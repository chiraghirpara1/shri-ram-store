// Adds a few SAMPLE products (only if the shop has none) and makes sure an admin exists.
// Run:  npm run seed   (from the project root or the server folder)
import 'dotenv/config';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import Admin from './models/Admin.js';

const watchSpecs = [
  { key: 'Type', value: "Men's chronograph-style watch" },
  { key: 'Dial', value: '3 sub-dials + date display' },
  { key: 'Strap', value: 'Crocodile-pattern leather style strap' },
  { key: 'Body', value: 'Premium finish' },
];

const samples = [
  { name: 'Premium Chronograph Watch - Black Dial', category: 'watches', price: 1349, mrp: 2999, stock: 10, featured: true,
    description: 'Elegant and classy men\'s chronograph-style watch with a black dial. Perfect for every occasion.', specs: watchSpecs },
  { name: 'Premium Chronograph Watch - Brown Dial', category: 'watches', price: 1349, mrp: 2999, stock: 10, featured: true,
    description: 'Elegant and classy men\'s chronograph-style watch with a brown dial. Perfect for every occasion.', specs: watchSpecs },
  { name: 'Premium Chronograph Watch - White Dial', category: 'watches', price: 1349, mrp: 2999, stock: 10, featured: true,
    description: 'Elegant and classy men\'s chronograph-style watch with a white dial. Perfect for every occasion.', specs: watchSpecs },
  { name: 'Wireless Bluetooth Earbuds', category: 'electronics', price: 799, mrp: 1999, stock: 15, featured: true,
    description: 'Compact true-wireless earbuds with charging case.' },
  { name: 'Fast Charger with Type-C Cable', category: 'mobile-accessories', price: 349, mrp: 699, stock: 25,
    description: 'Fast wall charger with a Type-C cable.' },
  { name: 'Smart Fitness Band', category: 'electronics', price: 1199, mrp: 2499, stock: 8,
    description: 'Fitness band with heart-rate and step tracking.' },
];

await mongoose.connect(process.env.MONGO_URI);

if (!(await Admin.countDocuments()) && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  await Admin.create({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
  console.log('Admin created:', process.env.ADMIN_EMAIL);
}

if ((await Product.countDocuments()) === 0) {
  for (const s of samples) await Product.create(s);
  console.log(`Added ${samples.length} sample products (edit or delete them from the admin panel).`);
} else {
  console.log('Products already exist - nothing added.');
}

await mongoose.disconnect();
