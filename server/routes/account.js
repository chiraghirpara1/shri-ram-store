import { Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import { requireUser } from '../middleware/auth.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again after 15 minutes.' },
});

const cleanPhone = (p) => String(p || '').replace(/\D/g, '').slice(-10);
const sign = (u) =>
  jwt.sign({ id: u._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '30d' });
const publicUser = (u) => ({
  id: String(u._id),
  name: u.name,
  phone: u.phone,
  wishlist: u.wishlist.map(String),
});

router.post('/register', limiter, async (req, res, next) => {
  try {
    const { name = '', password = '' } = req.body;
    const phone = cleanPhone(req.body.phone);
    if (!name.trim()) return res.status(400).json({ message: 'Please enter your name' });
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    const user = await User.create({ name: name.trim(), phone, password });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(400).json({ message: 'This mobile number is already registered. Please login.' });
    }
    next(e);
  }
});

router.post('/login', limiter, async (req, res, next) => {
  try {
    const user = await User.findOne({ phone: cleanPhone(req.body.phone) });
    if (!user || !(await user.matchPassword(String(req.body.password || '')))) {
      return res.status(401).json({ message: 'Incorrect mobile number or password' });
    }
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (e) {
    next(e);
  }
});

router.get('/me', requireUser, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Account not found. Please login again' });
    res.json(publicUser(user));
  } catch (e) {
    next(e);
  }
});

// ---------- My orders (with status) ----------
router.get('/orders', requireUser, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(100);
    const reviews = await Review.find({ order: { $in: orders.map((o) => o._id) } }).select('order product');
    const done = new Set(reviews.map((r) => `${r.order}_${r.product}`));
    res.json(
      orders.map((o) => {
        const obj = o.toObject();
        obj.items = obj.items.map((i) => ({ ...i, reviewed: done.has(`${o._id}_${i.product}`) }));
        return obj;
      })
    );
  } catch (e) {
    next(e);
  }
});

// ---------- Wishlist ----------
router.get('/wishlist', requireUser, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate({ path: 'wishlist', match: { active: true } });
    if (!user) return res.status(401).json({ message: 'Account not found' });
    res.json({ items: user.wishlist.filter(Boolean) });
  } catch (e) {
    next(e);
  }
});

router.post('/wishlist/:id', requireUser, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid product' });
    if (!(await Product.exists({ _id: req.params.id }))) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { wishlist: req.params.id } },
      { new: true }
    );
    if (!user) return res.status(401).json({ message: 'Account not found' });
    res.json({ wishlist: user.wishlist.map(String) });
  } catch (e) {
    next(e);
  }
});

router.delete('/wishlist/:id', requireUser, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid product' });
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { wishlist: req.params.id } },
      { new: true }
    );
    if (!user) return res.status(401).json({ message: 'Account not found' });
    res.json({ wishlist: user.wishlist.map(String) });
  } catch (e) {
    next(e);
  }
});

export default router;
