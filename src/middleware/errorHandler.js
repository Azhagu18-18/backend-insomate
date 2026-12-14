export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  const isProd = process.env.NODE_ENV === 'production';

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ message: `Duplicate value for ${field}` });
  }

  if (err.name === 'MulterError' || err.message?.includes('Only JPEG')) {
    return res.status(400).json({ message: err.message });
  }

  if (!isProd) {
    console.error('[Error]', err.message);
  }

  res.status(status).json({
    message: status === 500 && isProd ? 'An unexpected server error occurred' : err.message || 'Server error'
  });
}
