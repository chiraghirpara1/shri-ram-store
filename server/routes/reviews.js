import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Review from '../models/Review.js';
import Order from '../models/Order.js';

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Bahut zyada koshish, thodi der baad try karo.' },
});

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
    res.json({ items, count: agg[0]?.count || 0, avg: agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0 });
  } catch (e) { next(e); }
});

router.post('/', limiter, async (req, res, next) => {
  try {
    const { productId, orderNumber = '', phone = '', comment = '' } = req.body;
    const rating = Math.round(Number(req.body.rating));
    if (!mongoose.isValidObjectId(productId) || !(rating >= 1 && rating <= 5)) {
      return res.status(400).json({ message: 'Rating 1 se 5 ke beech chuno' });
    }
    const order = await Order.findOne({ orderNumber: String(orderNumber).trim().toUpperCase() });
    const ph = String(phone).replace(/\D/g, '').slice(-10);
    if (!order || order.customer.phone !== ph) {
      return res.status(400).json({ message: 'Order number aur mobile number match nahi hue' });
    }
    if (order.status !== 'delivered') {
      return res.status(400).json({ message: 'Review order deliver hone ke baad hi de sakte ho' });
    }
    if (!order.items.some((i) => String(i.product) === String(productId))) {
      return res.status(400).json({ message: 'Ye product is order me nahi tha' });
    }
    await Review.create({
      product: productId,
      order: order._id,
      name: order.customer.name.trim().split(' ')[0],
      rating,
      comment: String(comment).trim().slice(0, 600),
    });
    res.status(201).json({ message: 'Thank you! Aapka review jud gaya' });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: 'Is order ke liye aap review de chuke ho' });
    next(e);
  }
});

export default router;