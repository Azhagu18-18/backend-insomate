import express from 'express';
import { body } from 'express-validator';
import Enquiry from '../models/Enquiry.js';
import { protect, requireRole } from '../middleware/auth.js';
import { formLimiter } from '../middleware/security.js';
import { handleValidation } from '../middleware/validate.js';
import { sendMailSafe } from '../utils/mailer.js';

const router = express.Router();

router.post(
  '/',
  formLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('type').optional().isIn(['course', 'contact', 'stock_alert']),
    body('phone').optional().trim().isLength({ max: 25 }),
    body('message').optional().trim().isLength({ max: 2000 })
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const enquiry = await Enquiry.create({
        type: req.body.type || 'contact',
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone || '',
        college: req.body.college || '',
        courseSlug: req.body.courseSlug || '',
        preferredBatch: req.body.preferredBatch || '',
        subject: req.body.subject || '',
        message: req.body.message || ''
      });

      await sendMailSafe({
        to: process.env.MAIL_FROM || 'support@insomate.com',
        subject: `New INSOMATE ${enquiry.type.toUpperCase()} Enquiry from ${enquiry.name}`,
        text: `Name: ${enquiry.name}\nEmail: ${enquiry.email}\nPhone: ${enquiry.phone}\nMessage: ${enquiry.message}`,
        html: `<p><strong>Type:</strong> ${enquiry.type}</p><p><strong>Name:</strong> ${enquiry.name}</p><p><strong>Email:</strong> ${enquiry.email}</p><p><strong>Phone:</strong> ${enquiry.phone}</p><p>${enquiry.message}</p>`
      });

      res.status(201).json({ enquiry, message: 'Thank you! Your enquiry has been received.' });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const filter = req.query.type ? { type: req.query.type } : {};
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(150);
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { ...(status ? { status } : {}), ...(adminNotes !== undefined ? { adminNotes } : {}) },
      { new: true, runValidators: true }
    );
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
    res.json({ enquiry });
  } catch (err) {
    next(err);
  }
});

export default router;
