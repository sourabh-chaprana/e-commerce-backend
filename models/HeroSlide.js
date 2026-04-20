import mongoose from 'mongoose';

const heroSlideSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    badge: { type: String, default: '', trim: true },
    buttonText: { type: String, default: 'Shop Now' },
    buttonLink: { type: String, default: '/' },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('HeroSlide', heroSlideSchema);
