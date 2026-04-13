import express from 'express';
import { upload } from '../config/upload.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { isAdmin } from '../middleware/roleMiddleware.js';

const router = express.Router();

// POST /api/upload — admin only, returns Cloudinary URL
router.post(
  '/',
  verifyToken,
  isAdmin,
  upload.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    // req.file.path is the full Cloudinary HTTPS URL
    res.json({ url: req.file.path });
  }
);

// Multer / Cloudinary error handler
router.use((err, _req, res, _next) => {
  console.error('[UPLOAD ERROR]', err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'File too large. Max size is 5 MB.' });
  }
  res.status(400).json({ message: err.message || 'Upload failed' });
});

export default router;
