// MUST be first import — loads .env before any other module reads process.env
import './config/env.js';

import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import shippingRoutes from './routes/shipping.routes.js';
import hotSaleRoutes from './routes/hotSale.routes.js';
import heroSlideRoutes from './routes/heroSlide.routes.js';

connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/hotsale', hotSaleRoutes);
app.use('/api/heroslides', heroSlideRoutes);

app.get('/', (_req, res) => {
  res.json({ message: '🛍️ Garments eCommerce API is running' });
});

app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
