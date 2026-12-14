import { Router } from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import Image from '../models/Image.js';
import { requireAdmin } from '../middleware/auth.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG or WEBP images are allowed'));
  },
});

export const uploadRouter = Router();
export const imageRouter = Router();

// Admin: upload photos -> saved in MongoDB, returns their public URLs
uploadRouter.post('/', requireAdmin, (req, res) => {
  upload.array('images', 8)(req, res, async (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be under 5 MB' : err.message;
      return res.status(400).json({ message });
    }
    try {
      const docs = await Image.insertMany(
        (req.files || []).map((f) => ({ data: f.buffer, contentType: f.mimetype }))
      );
      res.json({ urls: docs.map((d) => `/api/images/${d._id}`) });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Could not save image' });
    }
  });
});

// Public: serve a photo (cached hard by the browser; ids never change content)
imageRouter.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).end();
    const img = await Image.findById(req.params.id);
    if (!img) return res.status(404).end();
    res.set({
      'Content-Type': img.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    res.send(img.data);
  } catch (e) {
    next(e);
  }
});

export default uploadRouter;
