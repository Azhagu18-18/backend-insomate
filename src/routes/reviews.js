import express from 'express';
import Review from '../models/Review.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

/**
 * Future Google Business Profile / Places API provider hook.
 * When GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID are configured,
 * this endpoint can seamlessly switch to live Google Places reviews.
 * Until then, it serves clearly labeled sample/demo review cards.
 */
router.get('/', async (req, res, next) => {
  try {
    const includeAll = req.query.all === 'true';
    const filter = includeAll ? {} : { isPublished: true };
    const reviews = await Review.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    res.json({
      provider: process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID ? 'google_places_ready' : 'demo_preview',
      isDemoMode: true,
      reviews
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const review = await Review.create(req.body);
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ review });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, requireRole('admin', 'superadmin'), async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
