const router = require("express").Router();
const controller = require("../controllers/task.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { createTaskRules, statusRule } = require("../validators/task.validator");
const { param } = require("express-validator");

router.use(authenticate); // entire task API requires login (Phase 4)

router.get("/", controller.getTasks);
router.post("/", createTaskRules, validate, controller.createTask);
router.put("/:id", param("id").isUUID(), validate, controller.updateTask);
router.patch("/:id/status", statusRule, validate, controller.updateStatus);
router.delete("/:id", param("id").isUUID(), validate, controller.deleteTask);

module.exports = router;
