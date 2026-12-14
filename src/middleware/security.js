import rateLimit from 'express-rate-limit';

function cleanValue(val) {
  if (Array.isArray(val)) {
    return val.map(cleanValue);
  }
  if (val && typeof val === 'object') {
    const cleaned = {};
    for (const key of Object.keys(val)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = cleanValue(val[key]);
    }
    return cleaned;
  }
  return val;
}

function sanitizeObjectInPlace(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
    } else {
      obj[key] = cleanValue(obj[key]);
    }
  }
}

export function mongoSanitizeMiddleware(req, _res, next) {
  if (req.body) req.body = cleanValue(req.body);
  if (req.params) sanitizeObjectInPlace(req.params);
  if (req.query) sanitizeObjectInPlace(req.query);
  next();
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again shortly.' }
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please wait 15 minutes.' }
});

export const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many submissions. Please try again shortly.' }
});
