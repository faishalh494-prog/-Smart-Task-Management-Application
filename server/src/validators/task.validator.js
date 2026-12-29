const { body, param } = require("express-validator");

const createTaskRules = [
  body("title").isString().trim().notEmpty().withMessage("Title is required").isLength({ max: 200 }),
  body("description").optional().isString().trim().isLength({ max: 2000 }),
  body("priority").optional().isIn(["low", "medium", "high"]).withMessage("Priority must be low, medium or high"),
  body("status").optional().isIn(["todo", "in_progress", "done"]).withMessage("Invalid status"),
  body("due_date").optional({ checkFalsy: true }).isISO8601().withMessage("due_date must be a valid date"),
];

const statusRule = [
  param("id").isUUID().withMessage("Invalid task id"),
  body("status").isIn(["todo", "in_progress", "done"]).withMessage("Invalid status"),
];

module.exports = { createTaskRules, statusRule };
