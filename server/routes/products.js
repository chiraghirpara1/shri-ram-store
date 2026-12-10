import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const FIELDS = [
  'name', 'brand', 'category', 'description', 'price', 'mrp',
  'stock', 'images', 'specs', 'featured', 'active',
];
const pick = (body) => {
  const out = {};
  for (const k of FIELDS) if (body[k] !== undefined) out[k] = body[k];
  return out;
};

const SORTS = {
  new: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
};

// Public: list products
router.get('/', async (req, res, next) => {
  try {
    const { category, q, sort = 'new', featured, minPrice, maxPrice } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit) || 12));

    const filter = { active: true };
    if (category) filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (q) {
      const rx = new RegExp(esc(String(q).trim()), 'i');
      filter.$or = [{ name: rx }, { brand: rx }, { description: rx }];
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort(SORTS[sort] || SORTS.new)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (e) {
    next(e);
  }
});

// Admin: list everything (including hidden)
router.get('/admin/all', requireAdmin, async (req, res, next) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (q) {
      const rx = new RegExp(esc(String(q).trim()), 'i');
      filter.$or = [{ name: rx }, { brand: rx }];
    }
    const items = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ items, total: items.length });
  } catch (e) {
    next(e);
  }
});

// Admin: single product by id (for edit form, includes hidden)
router.get('/admin/:id', requireAdmin, async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json(p);
  } catch (e) {
    next(e);
  }
});

// Public: single product by slug or id (+ related)
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.isValidObjectId(idOrSlug)
      ? { _id: idOrSlug, active: true }
      : { slug: idOrSlug, active: true };
    const product = await Product.findOne(query);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const related = await Product.find({
      active: true,
      category: product.category,
      _id: { $ne: product._id },
    })
      .sort({ createdAt: -1 })
      .limit(4);
    res.json({ product, related });
  } catch (e) {
    next(e);
  }
});

// Admin: create
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.create(pick(req.body));
    res.status(201).json(product);
  } catch (e) {
    next(e);
  }
});

// Admin: update
router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    Object.assign(product, pick(req.body));
    await product.save();
    res.json(product);
  } catch (e) {
    next(e);
  }
});

// Admin: delete
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Deleted' });
  } catch (e) {
    next(e);
  }
});

export default router;
