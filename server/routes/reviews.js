import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { requireUser } from '../middleware/auth.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many attempts. Please try again later.' },
});

// Which of this customer's orders can still be reviewed for this product?
async function eligibility(userId, productId) {
  const delivered = await Order.find({
    user: userId,
    status: 'delivered',
    'items.product': productId,
  }).sort({ createdAt: -1 });

  if (delivered.length) {
    const done = await Review.find({
      order: { $in: delivered.map((o) => o._id) },
      product: productId,
    }).select('order');
    const doneSet = new Set(done.map((r) => String(r.order)));
    const open = delivered.find((o) => !doneSet.has(String(o._id)));
    return open ? { state: 'can_review', order: open } : { state: 'reviewed' };
  }

  const waiting = await Order.exists({
    user: userId,
    status: { $nin: ['delivered', 'cancelled'] },
    'items.product': productId,
  });
  return { state: waiting ? 'waiting' : 'not_bought' };
}

// Public: reviews of a product
router.get('/product/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.json({ items: [], count: 0, avg: 0 });
    const pid = new mongoose.Types.ObjectId(req.params.id);
    const [items, agg] = await Promise.all([
      Review.find({ product: pid }).sort({ createdAt: -1 }).limit(50).select('name rating comment createdAt'),
      Review.aggregate([
        { $match: { product: pid } },
        { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);
    res.json({
      items,
      count: agg[0]?.count || 0,
      avg: agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0,
    });
  } catch (e) {
    next(e);
  }
});

// Logged-in customer: can I review this product?
router.get('/can/:id', requireUser, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.json({ state: 'not_bought' });
    const { state } = await eligibility(req.user.id, req.params.id);
    res.json({ state });
  } catch (e) {
    next(e);
  }
});

// Logged-in customer: post a review (only for a delivered order of theirs)
router.post('/', limiter, requireUser, async (req, res, next) => {
  try {
    const { productId, comment = '' } = req.body;
    const rating = Math.round(Number(req.body.rating));
    if (!mongoose.isValidObjectId(productId) || !(rating >= 1 && rating <= 5)) {
      return res.status(400).json({ message: 'Choose a rating from 1 to 5' });
    }
    const { state, order } = await eligibility(req.user.id, productId);
    if (state === 'reviewed') return res.status(400).json({ message: 'You have already reviewed this product' });
    if (state === 'waiting') {
      return res.status(400).json({ message: 'You can review this product after your order is delivered' });
    }
    if (state !== 'can_review') {
      return res.status(400).json({ message: 'Only customers who bought this product can review it' });
    }
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Please login again' });
    await Review.create({
      product: productId,
      order: order._id,
      user: user._id,
      name: user.name.trim().split(' ')[0],
      rating,
      comment: String(comment).trim().slice(0, 600),
    });
    res.status(201).json({ message: 'Thank you! Your review has been added' });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: 'You have already reviewed this product' });
    next(e);
  }
});

export default router;
