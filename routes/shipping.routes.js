import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { isAdmin } from '../middleware/roleMiddleware.js';
import {
  calculateShipping,
  createOrder,
  trackShipment,
  getAllShipments,
  getShipmentByOrder,
} from '../controllers/shipping.controller.js';

const router = express.Router();

// Public — anyone can check rates or track
router.post('/calculate', calculateShipping);
router.get('/track/:awb', trackShipment);

// Authenticated users — create a shipment
router.post('/create-order', verifyToken, createOrder);
router.get('/order/:orderId', verifyToken, getShipmentByOrder);

// Admin only — view all shipments
router.get('/all', verifyToken, isAdmin, getAllShipments);

export default router;
