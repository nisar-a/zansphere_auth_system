const User = require('../models/User');
const AppError = require('../utils/appError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../utils/tokenUtils');

const authenticateToken = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Missing access token', 401, 'MISSING_ACCESS_TOKEN');
  }

  const token = authHeader.split(' ')[1];

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Access token expired', 401, 'ACCESS_TOKEN_EXPIRED');
    }

    throw new AppError('Invalid access token', 401, 'INVALID_ACCESS_TOKEN');
  }

  const user = await User.findById(payload.id).select('name email createdAt updatedAt');

  if (!user) {
    throw new AppError('User not found', 401, 'USER_NOT_FOUND');
  }

  req.user = user;
  next();
});

module.exports = {
  authenticateToken,
};