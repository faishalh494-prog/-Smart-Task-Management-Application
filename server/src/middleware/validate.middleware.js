const { validationResult } = require("express-validator");

// Runs validation chains and rejects invalid requests (Phase 2)
module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  next();
};
