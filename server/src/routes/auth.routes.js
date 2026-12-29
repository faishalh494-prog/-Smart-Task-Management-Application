const router = require("express").Router();
const controller = require("../controllers/auth.controller");
const { registerRules, loginRules } = require("../validators/auth.validator");
const validate = require("../middleware/validate.middleware");

router.post("/register", registerRules, validate, controller.register);
router.post("/login", loginRules, validate, controller.login);
router.post("/logout", controller.logout);

module.exports = router;
