const { validationResult } = require('express-validator');
const { BadRequestError } = require('../utils/errors');

function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const formatted = errors.array().map((err) => ({
    field: err.path,
    message: err.msg
  }));

  return next(new BadRequestError(formatted[0].message, formatted));
}

module.exports = validateRequest;
