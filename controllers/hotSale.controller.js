import HotSale from '../models/HotSale.js';
import Product from '../models/Product.js';

// GET /api/hotsale — public, returns only active items with product details
export const getActiveHotSale = async (req, res) => {
  try {
    const items = await HotSale.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .populate('product');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/hotsale/all — admin, returns all items (active + inactive)
export const getAllHotSale = async (req, res) => {
  try {
    const items = await HotSale.find()
      .sort({ sortOrder: 1, createdAt: -1 })
      .populate('product');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/hotsale — admin, add a product to hot sale
export const addHotSaleItem = async (req, res) => {
  try {
    const { productId, label, discount, sortOrder } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if already in hot sale
    const existing = await HotSale.findOne({ product: productId });
    if (existing) {
      return res.status(409).json({ message: 'This product is already in Hot Sale' });
    }

    const item = await HotSale.create({
      product: productId,
      label: label || 'Hot Deal',
      discount: Number(discount) || 0,
      sortOrder: Number(sortOrder) || 0,
    });

    const populated = await item.populate('product');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/hotsale/:id — admin, update label / discount / isActive / sortOrder
export const updateHotSaleItem = async (req, res) => {
  try {
    const { label, discount, isActive, sortOrder } = req.body;

    const update = {};
    if (label       !== undefined) update.label      = label;
    if (discount    !== undefined) update.discount   = Number(discount);
    if (isActive    !== undefined) update.isActive   = isActive;
    if (sortOrder   !== undefined) update.sortOrder  = Number(sortOrder);

    const item = await HotSale.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    ).populate('product');

    if (!item) return res.status(404).json({ message: 'Hot Sale item not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/hotsale/:id — admin, remove from hot sale
export const deleteHotSaleItem = async (req, res) => {
  try {
    const item = await HotSale.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Hot Sale item not found' });
    res.json({ message: 'Removed from Hot Sale' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
