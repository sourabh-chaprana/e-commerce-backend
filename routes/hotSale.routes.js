import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { isAdmin } from '../middleware/roleMiddleware.js';
import {
  getActiveHotSale,
  getAllHotSale,
  addHotSaleItem,
  updateHotSaleItem,
  deleteHotSaleItem,
} from '../controllers/hotSale.controller.js';

const router = express.Router();

// Public — frontend slider
router.get('/', getActiveHotSale);

// Admin only
router.get('/all', verifyToken, isAdmin, getAllHotSale);
router.post('/', verifyToken, isAdmin, addHotSaleItem);
router.put('/:id', verifyToken, isAdmin, updateHotSaleItem);
router.delete('/:id', verifyToken, isAdmin, deleteHotSaleItem);

export default router;
