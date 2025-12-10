const ApiError = require('../utils/ApiError');

function notFound(req, res, next) {
  next(new ApiError(404, 'Route tidak ditemukan'));
}

function errorHandler(err, req, res, next) {
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message =
    err.message || 'Terjadi kesalahan pada server';

  res.status(statusCode).json({
    message,
  });
}

module.exports = {
  notFound,
  errorHandler,
};
