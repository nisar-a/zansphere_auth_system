const AppError = require('../utils/appError');

const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_SERVER_ERROR';
  const message = err.message || 'Something went wrong';

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource id',
      code: 'INVALID_ID',
    });
  }

  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `${duplicateField} already exists`,
      code: 'DUPLICATE_ENTRY',
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      errors: Object.values(err.errors).map((item) => item.message),
    });
  }

  if (err.code === 'ACCESS_TOKEN_EXPIRED') {
    return res.status(401).json({
      success: false,
      message: 'Access token expired. Use the refresh endpoint to obtain a new access token.',
      code,
      refreshEndpoint: '/api/auth/refresh',
    });
  }

  if (err.code === 'REFRESH_TOKEN_EXPIRED') {
    return res.status(401).json({
      success: false,
      message: 'Refresh token expired. Please log in again.',
      code,
      refreshEndpoint: '/api/auth/login',
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    code,
  });
};

module.exports = {
  notFound,
  errorHandler,
};