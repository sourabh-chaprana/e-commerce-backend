import express from 'express';
import {
  getActiveSlides,
  getAllSlides,
  createSlide,
  updateSlide,
  deleteSlide,
} from '../controllers/heroSlide.controller.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { isAdmin } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getActiveSlides);
router.get('/all', verifyToken, isAdmin, getAllSlides);
router.post('/', verifyToken, isAdmin, createSlide);
router.put('/:id', verifyToken, isAdmin, updateSlide);
router.delete('/:id', verifyToken, isAdmin, deleteSlide);

export default router;
