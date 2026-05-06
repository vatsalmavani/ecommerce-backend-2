const router = require("express").Router();
const upload = require("../middleware/multer");

const validate = require("../middleware/validator");
const asyncHandler = require("../utils/asyncHandler");

const authSchema = require("../validators/authSchema");
const authController = require("../controllers/authController");

router.post(
  "/login",
  validate(authSchema.login),
  asyncHandler(authController.login),
);

router.post(
  "/signup-customer",
  validate(authSchema.signup),
  asyncHandler(authController.signupCustomer),
);

router.post("/refresh", asyncHandler(authController.refresh));

// TODO: logout

module.exports = router;
