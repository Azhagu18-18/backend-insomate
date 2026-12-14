import express from 'express';
import { body } from 'express-validator';
import SiteContent from '../models/SiteContent.js';
import Newsletter from '../models/Newsletter.js';
import { protect, requireRole } from '../middleware/auth.js';
import { formLimiter } from '../middleware/security.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const content = await SiteContent.findOne({ key: 'main' });
    res.json({ content });
  } catch (err) {
    next(err);
  }
});

router.put('/', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const content = await SiteContent.findOneAndUpdate({ key: 'main' }, req.body, {
      new: true,
      upsert: true,
      runValidators: true
    });
    res.json({ content });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/newsletter',
  formLimiter,
  [body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address')],
  handleValidation,
  async (req, res, next) => {
    try {
      const { email } = req.body;
      const exists = await Newsletter.findOne({ email });
      if (exists) {
        return res.json({ message: 'You are already subscribed to INSOMATE updates.' });
      }
      await Newsletter.create({ email });
      res.status(201).json({ message: 'Subscribed! Watch your inbox for INSOMATE drops and Academy updates.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
