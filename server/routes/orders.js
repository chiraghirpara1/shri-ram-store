import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { requireAdmin, requireUser } from '../middleware/auth.js';

const router = Router();

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many orders from this device. Please try again later.' },
});

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

// status can only move forward
const NEXT = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

// Public: place an order (prices are always taken from the database)
router.post('/', orderLimiter, requireUser, async (req, res, next) => {
  try {
    const { customer = {}, items, paymentMethod = 'COD', note = '' } = req.body;

    const phone = String(customer.phone || '').replace(/\D/g, '').slice(-10);
    if (!customer.name?.trim() || !/^[6-9]\d{9}$/.test(phone) || !customer.address?.trim()) {
      return res
        .status(400)
        .json({ message: 'Please enter a valid name, 10-digit mobile number and address' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    // merge duplicate lines
    const wanted = new Map();
    for (const it of items) {
      const qty = Math.max(1, Math.min(10, parseInt(it.qty) || 1));
      const key = String(it.productId);
      wanted.set(key, (wanted.get(key) || 0) + qty);
    }

    const products = await Product.find({ _id: { $in: [...wanted.keys()] }, active: true });
    const byId = new Map(products.map((p) => [String(p._id), p]));

    const lines = [];
    for (const [id, qty] of wanted) {
      const p = byId.get(id);
      if (!p) return res.status(400).json({ message: 'A product in your cart is no longer available' });
      if (p.stock < qty) {
        return res.status(400).json({
          message: p.stock > 0 ? `${p.name}: only ${p.stock} left in stock` : `${p.name} is out of stock`,
        });
      }
      lines.push({ product: p._id, name: p.name, price: p.price, qty, image: p.images?.[0] || '' });
    }

    // reserve stock (atomic per product, rolled back on failure)
    const reserved = [];
    const rollback = async () => {
      for (const r of reserved) await Product.updateOne({ _id: r.product }, { $inc: { stock: r.qty } });
    };
    for (const l of lines) {
      const r = await Product.updateOne({ _id: l.product, stock: { $gte: l.qty } }, { $inc: { stock: -l.qty } });
      if (!r.modifiedCount) {
        await rollback();
        return res.status(400).json({ message: `${l.name} just went out of stock. Please update your cart.` });
      }
      reserved.push(l);
    }

    try {
      const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
      const order = await Order.create({
        customer: {
          name: customer.name.trim(),
          phone,
          address: customer.address.trim(),
          city: customer.city?.trim() || '',
          pincode: customer.pincode?.trim() || '',
        },
        user: req.user.id,
        items: lines,
        total,
        paymentMethod: ['COD', 'UPI', 'PICKUP'].includes(paymentMethod) ? paymentMethod : 'COD',
        note: String(note).slice(0, 500),
      });
      res.status(201).json({ orderNumber: order.orderNumber, total: order.total });
    } catch (err) {
      await rollback();
      throw err;
    }
  } catch (e) {
    next(e);
  }
});

// Public: basic order summary for the confirmation page (no personal details)
router.get('/track/:orderNumber', async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber }).select(
      'orderNumber items total status paymentMethod createdAt'
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (e) {
    next(e);
  }
});

// ---------- Admin ----------

router.get('/stats', requireAdmin, async (req, res, next) => {
  try {
    const [totalOrders, pendingOrders, revenueAgg, totalProducts, lowStock, recent] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, sum: { $sum: '$total' } } },
      ]),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 3 } }).select('name stock slug').sort({ stock: 1 }).limit(8),
      Order.find().sort({ createdAt: -1 }).limit(6),
    ]);
    res.json({
      totalOrders,
      pendingOrders,
      revenue: revenueAgg[0]?.sum || 0,
      totalProducts,
      lowStock,
      recent,
    });
  } catch (e) {
    next(e);
  }
});

router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const { status, q } = req.query;
    const filter = {};
    if (status && STATUSES.includes(status)) filter.status = status;
    if (q) {
      const rx = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ orderNumber: rx }, { 'customer.name': rx }, { 'customer.phone': rx }];
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(300);
    res.json(orders);
  } catch (e) {
    next(e);
  }
});

router.patch('/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (status === order.status) return res.json(order);
    if (!NEXT[order.status].includes(status)) {
      return res.status(400).json({ message: `Order cannot be changed from ${order.status} to ${status}` });
    }
    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const it of order.items) {
        await Product.updateOne({ _id: it.product }, { $inc: { stock: it.qty } });
      }
    }
    order.status = status;
    await order.save();
    res.json(order);
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Deleted' });
  } catch (e) {
    next(e);
  }
});

export default router;
