const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  let errors;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'An account with this email address already exists.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(err.errors).reduce((acc, fieldError) => {
      acc[fieldError.path] = fieldError.message;
      return acc;
    }, {});
    message = Object.values(errors)[0] || 'Validation failed.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[Server Error]', err);
  }

  const response = {
    success: false,
    message:
      statusCode >= 500 && process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred. Please try again later.'
        : message,
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

module.exports = { notFound, errorHandler };
