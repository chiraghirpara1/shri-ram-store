import { Router } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import Admin from '../models/Admin.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again after 15 minutes.' },
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email = '', password = '' } = req.body;
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: admin._id, email: admin.email, role: 'admin' }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });
    res.json({ token, email: admin.email });
  } catch (e) {
    next(e);
  }
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ email: req.admin.email });
});

router.post('/change-password', requireAdmin, async (req, res, next) => {
  try {
    const { currentPassword = '', newPassword = '' } = req.body;
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }
    const admin = await Admin.findById(req.admin.id);
    if (!admin || !(await admin.matchPassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    admin.password = newPassword;
    await admin.save();
    res.json({ message: 'Password updated' });
  } catch (e) {
    next(e);
  }
});

export default router;
