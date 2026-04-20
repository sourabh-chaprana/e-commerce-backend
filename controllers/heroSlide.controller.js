import HeroSlide from '../models/HeroSlide.js';

export const getActiveSlides = async (_req, res) => {
  try {
    const slides = await HeroSlide.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 });
    res.json(slides);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllSlides = async (_req, res) => {
  try {
    const slides = await HeroSlide.find().sort({ sortOrder: 1, createdAt: -1 });
    res.json(slides);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createSlide = async (req, res) => {
  try {
    const slide = await HeroSlide.create(req.body);
    res.status(201).json(slide);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateSlide = async (req, res) => {
  try {
    const slide = await HeroSlide.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!slide) return res.status(404).json({ message: 'Slide not found' });
    res.json(slide);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteSlide = async (req, res) => {
  try {
    const slide = await HeroSlide.findByIdAndDelete(req.params.id);
    if (!slide) return res.status(404).json({ message: 'Slide not found' });
    res.json({ message: 'Slide deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
